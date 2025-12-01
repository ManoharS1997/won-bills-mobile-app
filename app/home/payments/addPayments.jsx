/**
 * Author: NowIT Services - WON Apps
 * Date: 2025-03-11
 * Purpose: Handles addition of new payment.
 */

import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import React, { useState, useEffect, useCallback } from "react";
import { SelectList } from "react-native-dropdown-select-list";
import { CheckBox } from "@rneui/themed";
import Icon from "react-native-vector-icons/MaterialIcons";
import { DatePickerInput } from "react-native-paper-dates";
import { CreatePayment, CreatePaymentOrder } from "@/services/paymentServices";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "@/context/AuthContext";
import Loader from "@/components/common/Loader";
import {
  paymentFormData,
  modeOfPaymentOptions,
} from "@/data/formData/formData";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ActiveClients } from "@/services/clientServices";
import { ActiveInvoices } from "@/services/invoiceServices";
import AlertAwesome from "@/components/common/AlertAwesome";

const addPayment = React.memo(() => {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [isModalSpinnerVisible, setModalSpinnerVisible] = useState(false);
  const { auth } = useAuth();
  const [formData, setFormData] = useState(paymentFormData);
  const [clientsData, setClientsData] = useState([]);
  const [clientsId, setClientsId] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState("");
  const [selectedMOP, setSelectedMOP] = useState("");
  const [selectedInvoiceName, setSelectedInvoiceName] = useState("");
  const [invoicesData, setInvoicessData] = useState([]);
  const [clientFiltered, setClientFiltered] = useState();
  const [netAmount, setNetAmount] = useState(0);
  const [taxAmount, setTaxAmount] = useState(0);
  const [checked, setChecked] = React.useState(false);
  const [alertState, setAlertState] = useState({
    show: false,
    title: "",
    message: "",
    type: "success",
  });

  const activeClients = useCallback(async () => {
    await ActiveClients(auth.userId, auth.token)
      .then((res) => {
        if (res.data.success) {
          setClientsData(res.data.data);
        }
      })
      .catch((err) =>
        setAlertState({
          show: true,
          title: "Error",
          message: err.response?.data?.message || "An error occurred",
          type: "error",
        })
      );
  }, [auth]);

  const findClientById = (id, clientsData) => {
    return (
      clientsData.find((client) => client.client_id == id.toString()) || null
    );
  };

  useEffect(() => {
    const client = findClientById(clientsId, clientsData);
    setClientFiltered(client);
    if (clientFiltered) {
      setFormData({
        ...formData,
        client_name: client.client_name,
        client_id: clientsId,
      });
    }
  }, [clientsId, clientFiltered]);

  const activeInvoices = useCallback(async () => {
    await ActiveInvoices(auth.userId, auth.token)
      .then((res) => {
        if (res.data.success) {
          const invoiceDropdownData = res.data.data.map((invoice) => ({
            label: invoice.invoice_name,
            value: `${invoice.invoice_name} (${invoice.invoice_id})`,
            id: invoice.invoice_id.toString(),
            clientId: invoice.client.toString(),
            grossAmount: invoice.gross_amount,
            netAmount: invoice.net_amount,
            totalTaxAmount: invoice.total_tax_amount,
            dueDate: invoice.due_date,
          }));

          setInvoicessData(invoiceDropdownData);
        }
      })
      .catch((err) => {
        setAlertState({
          show: true,
          title: "Error",
          message: err.response.data.message || "An error occurred",
          type: "error",
        });
      });
  }, [auth]);

  useEffect(() => {
    (async () => {
      setModalSpinnerVisible(true);
      try {
        await Promise.all([activeClients(), activeInvoices()]);
      } finally {
        setModalSpinnerVisible(false);
      }
    })();
  }, []);

  const handleInputChange = (name, text) => {
    setFormData({
      ...formData,
      [name]: text,
    });
  };

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      payment_id: id,
    }));
  }, [id]);

  useEffect(() => {
    if (formData.mode_of_payment === "online_payment") {
      if (formData.schedule_date === "") {
        setFormData((prev) => ({
          ...prev,
          payment_state: "requested",
        }));
      } else {
        setFormData((prev) => ({
          ...prev,
          payment_state: "scheduled",
        }));
      }
    }
  }, [formData.mode_of_payment, formData.schedule_date]);

  const handleChange = () => {
    setChecked(!checked);
    if (!checked) {
      if (formData.mode_of_payment === "online_payment") {
        setFormData((prev) => ({
          ...prev,
          commission_by_customer: "true",
        }));
      } else {
        setFormData((prev) => ({
          ...prev,
          payment_state: "received",
        }));
      }
    } else {
      setFormData((prev) => ({
        ...prev,
        commission_by_customer: "false",
        payment_state: "saved",
      }));
    }
  };

  const handleAddPayment = useCallback(async () => {
    if (
      formData.mode_of_payment === "cheque" &&
      formData.cheque_number === null
    ) {
      setAlertState({
        show: true,
        title: "Error",
        message: "Cheque Number is Mandatory",
        type: "error",
      });
    } else {
      setModalSpinnerVisible(true);
      try {
        const res = await CreatePayment(id, formData, auth.token);

        if (!res.data.success) {
          throw new Error(res.data.message || "Payment creation failed");
        }

        const isOnlinePayment = formData.mode_of_payment === "online_payment";
        const noScheduleDate = !formData.schedule_date;

        if (isOnlinePayment && noScheduleDate) {
          const paymentData = {
            purchase_id: id,
            client_id: clientsId,
            gross_amount: parseInt(formData.invoice_amount, 10),
            invoice_id: formData.invoice_id,
            invoice_name: selectedInvoiceName,
            net_amount: netAmount,
            status: "active",
            user_id: auth.userId,
            clientPaysFees: formData.commission_by_customer,
            due_date: formData.payment_due_date,
          };

          await CreatePaymentOrder(auth.userId, paymentData, auth.token);
        }

        await AsyncStorage.removeItem("payments");
        router.push("/home/payments");
      } catch (err) {
        setAlertState({
          show: true,
          title: "Error",
          message:
            err.response?.data?.message || err.message || "An error occurred",
          type: "error",
        });
      } finally {
        setModalSpinnerVisible(false);
      }
    }
  }, [id, formData, auth, clientsId, netAmount, selectedInvoiceName]);

  return (
    <SafeAreaView className="bg-white h-full">
      <StatusBar barStyle="dark-content" />

      <Loader
        setModalSpinnerVisible={setModalSpinnerVisible}
        isModalSpinnerVisible={isModalSpinnerVisible}
      />
      <View className="px-5 py-2.5 custom-1024:px-[5rem] custom-1024:pt-10">
        <View className="flex flex-row border-b pb-2.5 border-[#e4e4e4] justify-between items-center mb-5">
          <TouchableOpacity onPress={() => router.push("/home/payments")}>
            <Icon name="keyboard-backspace" size={30} color="#1D61E7" />
          </TouchableOpacity>
          <Text className="text-lg font-poppins text-primary font-bold">
            Add Purchase Detail
          </Text>
        </View>
        <View className="h-[90%]">
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            keyboardVerticalOffset={100}
          >
            <ScrollView
              className="h-full"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ flexGrow: 1, paddingBottom: 30 }}
              keyboardShouldPersistTaps="handled"
            >
              <View className="flex mb-5 flex-row justify-between">
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Payment Id</Text>
                  <TextInput
                    editable={false}
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={`${formData.payment_id}`}
                    onChangeText={(text) =>
                      handleInputChange("payment_id", text)
                    }
                  />
                </View>
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Invoice Id</Text>
                  <SelectList
                    setSelected={(val) => {
                      const invoice = invoicesData.find((c) => c.value === val);
                      if (invoice) {
                        setSelectedInvoiceName(invoice.label);
                        setSelectedInvoice(invoice.label); // Store Name
                        setClientsId(invoice.clientId); // Store Name
                        setNetAmount(invoice.netAmount || 0);
                        setTaxAmount(invoice.totalTaxAmount || 0);
                        setFormData((prev) => ({
                          ...prev,
                          invoice_amount: invoice.grossAmount ?? 0,
                          invoice_id: invoice.id,
                          payment_due_date: invoice.dueDate,
                        }));
                      }
                    }}
                    data={invoicesData}
                    save="value"
                    placeholder={selectedInvoice || "Select Invoice"} // Show selected name
                    boxStyles={{
                      borderColor: "#d1d5db",
                      height: 42,
                      borderRadius: 8,
                      alignItems: "center",
                      paddingVertical: 0,
                    }}
                    dropdownStyles={{ borderColor: "#d1d5db" }}
                  />
                </View>
              </View>
              <View className="flex mb-5 flex-row justify-between">
                <View className="w-full">
                  <Text className="mb-1 font-poppins">Client</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.client_name}
                    onChangeText={(text) =>
                      handleInputChange("client_name", text)
                    }
                  />
                </View>
              </View>
              <View className="flex mb-5 flex-row justify-between">
                <View className="w-full">
                  <Text className="mb-1 font-poppins">Payment Note</Text>
                  <TextInput
                    className="w-full h-[6rem] px-2.5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.payment_note}
                    onChangeText={(text) =>
                      handleInputChange("payment_note", text)
                    }
                    textAlignVertical="top"
                    multiline={true} // Enable multiple lines
                    numberOfLines={4}
                  />
                </View>
              </View>
              <View className="flex mb-5 flex-row justify-between">
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Payment Due Date</Text>
                  <DatePickerInput
                    locale="en"
                    mode="outlined"
                    withDateFormatInLabel={false}
                    iconSize={22}
                    iconStyle={{ marginBottom: 0, paddingBottom: 0 }}
                    style={{
                      height: 40,
                      backgroundColor: "transparent",
                      borderColor: "#d1d5db", // Border color
                      borderWidth: 1,
                      borderRadius: 8,
                    }}
                    theme={{
                      colors: {
                        primary: "transparent", // Removes focus color
                        outline: "transparent",
                        onSurfaceVariant: "#1D61E7", // Keeps text readable
                      },
                    }}
                    value={
                      formData.payment_due_date
                        ? new Date(formData.payment_due_date)
                        : null
                    }
                    onChange={(d) => {
                      if (d instanceof Date && !isNaN(d)) {
                        const formattedDate = `${d.getFullYear()}-${String(
                          d.getMonth() + 1
                        ).padStart(2, "0")}-${String(d.getDate()).padStart(
                          2,
                          "0"
                        )}`;

                        setFormData({
                          ...formData,
                          payment_due_date: formattedDate,
                        });
                      }
                    }}
                    inputMode="start"
                  />
                </View>
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Schedule Date</Text>
                  <DatePickerInput
                    locale="en"
                    mode="outlined"
                    saveLabel="Select"
                    withDateFormatInLabel={false}
                    iconSize={22}
                    iconStyle={{ marginBottom: 0, paddingBottom: 0 }}
                    style={{
                      height: 40,
                      backgroundColor: "transparent",
                      borderColor: "#d1d5db", // Border color
                      borderWidth: 1,
                      borderRadius: 8,
                    }}
                    theme={{
                      colors: {
                        primary: "transparent", // Removes focus color
                        outline: "transparent",
                        onSurfaceVariant: "#1D61E7", // Keeps text readable
                      },
                    }}
                    value={
                      formData.schedule_date
                        ? new Date(formData.schedule_date)
                        : null
                    }
                    onChange={(d) => {
                      if (d instanceof Date && !isNaN(d)) {
                        const formattedDate = `${d.getFullYear()}-${String(
                          d.getMonth() + 1
                        ).padStart(2, "0")}-${String(d.getDate()).padStart(
                          2,
                          "0"
                        )}`;

                        setFormData({
                          ...formData,
                          schedule_date: formattedDate,
                        });
                      }
                    }}
                    inputMode="start"
                  />
                </View>
              </View>
              <View className="flex mb-5 flex-row justify-between">
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Mode of payment</Text>
                  <SelectList
                    setSelected={(val) => {
                      const mop = modeOfPaymentOptions.find(
                        (c) => c.value === val
                      );
                      if (mop) {
                        setSelectedMOP(mop.value); // Store Name
                        handleInputChange("mode_of_payment", mop.label); // Save ID in Form Data
                      }
                    }}
                    data={modeOfPaymentOptions}
                    save="value"
                    placeholder={selectedMOP || ""} // Show selected name
                    boxStyles={{
                      borderColor: "#d1d5db",
                      height: 42,
                      borderRadius: 8,
                      alignItems: "center",
                      paddingVertical: 0,
                    }}
                    dropdownStyles={{ borderColor: "#d1d5db" }}
                  />
                </View>
                {formData.mode_of_payment === "cheque" && (
                  <View className="w-[48%]">
                    <Text className="mb-1 font-poppins">Cheque Number</Text>
                    <TextInput
                      className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                      value={formData.cheque_number || ""}
                      onChangeText={(text) =>
                        handleInputChange("cheque_number", text)
                      }
                    />
                  </View>
                )}
              </View>
              <View className="flex flex-row items-center">
                <CheckBox
                  checked={checked}
                  onPress={handleChange}
                  containerStyle={{ margin: 0, padding: 0, marginLeft: 0 }}
                  iconType="material-community"
                  checkedIcon="checkbox-outline"
                  uncheckedIcon={"checkbox-blank-outline"}
                />
                <Text className="font-poppins">
                  {formData.mode_of_payment === "online_payment"
                    ? "Collect Service Charges by Customer"
                    : "Recieved"}
                </Text>
              </View>
              <View className="mt-10">
                <Text className="font-poppins text-primary font-medium">
                  Net Amount:{" "}
                  <Text className="text-black text-sm">₹ {netAmount}</Text>
                </Text>
                <Text className="font-poppins text-primary font-medium">
                  Tax Amount:{" "}
                  <Text className="text-black text-sm">₹ {taxAmount}</Text>
                </Text>
                <Text className="font-poppins text-primary font-medium">
                  Gross Amount:{" "}
                  <Text className="text-black text-sm">
                    ₹ {formData.invoice_amount}
                  </Text>
                </Text>
              </View>
              <View className="flex flex-row justify-between mt-5">
                <TouchableOpacity
                  onPress={handleAddPayment}
                  className="bg-primary rounded-lg px-6 py-2"
                >
                  <Text className="text-white font-poppins font-semibold">
                    Save
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </View>
      <View
        style={{
          position: "absolute",
          bottom: 0,
          height: Platform.OS === "ios" ? 80 : 50,
          paddingTop: 10,
          borderTopWidth: 1,
          borderTopColor: "#eee",
        }}
        className="bg-white w-full flex justify-start items-center"
      >
        <Text className="text-3xl">Payments</Text>
      </View>
      <AlertAwesome alertState={alertState} setAlertState={setAlertState} />
    </SafeAreaView>
  );
});

export default addPayment;
