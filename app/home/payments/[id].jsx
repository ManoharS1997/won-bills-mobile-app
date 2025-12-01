/**
 * Author: NowIT Services - WON Apps
 * Date: 2025-03-11
 * Purpose: Handles view and editing of added payment.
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
import {
  CreatePayment,
  CreatePaymentOrder,
  GetPaymentByCid,
} from "@/services/paymentServices";
import AlertAwesome from "@/components/common/AlertAwesome";
import { useAuth } from "@/context/AuthContext";
import Loader from "@/components/common/Loader";
import {
  paymentFormData,
  modeOfPaymentOptions,
} from "@/data/formData/formData";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ActiveClients } from "@/services/clientServices";
import { ActiveInvoices } from "@/services/invoiceServices";

const ViewPayment = React.memo(() => {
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
  const [editable, setEditable] = React.useState(false);
  const [invoicesLoaded, setInvoicesLoaded] = useState(false);
  const [alertState, setAlertState] = useState({
    show: false,
    title: "",
    message: "",
    type: "success",
  });

  const findInvoiceById = (id, invoicesData) => {
    return invoicesData.find((invoice) => invoice.id == id.toString()) || null;
  };

  const getPaymentByCid = useCallback(async () => {
    try {
      const res = await GetPaymentByCid(id, auth.userId, auth.token);
      const apiData = res.data.data;

      if (res.data.success && apiData) {
        setFormData((prevFormData) => ({
          ...prevFormData,
          cheque_number: apiData.cheque_number ?? null,
          client_name: apiData.client_name ?? "",
          commission_by_customer: apiData.commission_by_customer ?? "false",
          invoice_amount: apiData.invoice_amount ?? 0,
          invoice_id: apiData.invoice_id ?? "",
          mode_of_payment: apiData.mode_of_payment ?? "",
          payment_due_date: apiData.payment_due_date ?? "",
          payment_id: apiData.payment_id ?? "",
          payment_note: apiData.payment_note ?? "",
          payment_state: apiData.payment_state ?? "saved",
          schedule_date: apiData.schedule_date ?? "",
        }));

        setSelectedMOP(apiData.mode_of_payment);
        if (apiData.commission_by_customer === "true") {
          setChecked(true);
        } else {
          setChecked(false);
        }

        if (apiData.payment_state === "saved") {
          setChecked(false);
        }

        if (apiData.payment_state === "received") {
          setChecked(true);
        }

        // Find invoice using apiData.invoice_id instead of formData.invoice_id
        const data = findInvoiceById(apiData.invoice_id, invoicesData);
        if (data) {
          setSelectedInvoiceName(data.label);
          setSelectedInvoice(data.label); // Store Name
          setClientsId(data.clientId);
          setNetAmount(data.netAmount || 0);
          setTaxAmount(data.totalTaxAmount || 0);
        }
      } else {
        setFormData(paymentFormData);
      }
    } catch (err) {
      setAlertState({
        show: true,
        title: "Error",
        message: err.response?.data?.message || "An error occurred",
        type: "error",
      });
    }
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
  }, [auth.userId, auth.token]);

  const findClientById = (id, clientsData) => {
    return (
      clientsData.find((client) => client.client_id == id.toString()) || null
    );
  };

  useEffect(() => {
    if (formData.invoice_id) {
      const data = findInvoiceById(formData.invoice_id, invoicesData);
      if (data) {
        setSelectedInvoiceName(data.label);
        setSelectedInvoice(data.label);
        setClientsId(data.clientId);
        setNetAmount(data.netAmount || 0);
        setTaxAmount(data.totalTaxAmount || 0);
      }
    }
  }, [formData.mode_of_payment, formData.invoice_id, invoicesData]);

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
          setInvoicesLoaded(true);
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
  }, [auth.userId, auth.token]);

  useEffect(() => {
    (async () => {
      setModalSpinnerVisible(true);
      try {
        await activeClients(); // Load clients first
        await activeInvoices(); // Load invoices
      } finally {
        setModalSpinnerVisible(false);
      }
    })();
  }, []); // Only runs once when the component mounts

  useEffect(() => {
    if (invoicesLoaded) {
      getPaymentByCid(); // Fetch payment details only after invoices are loaded
    }
  }, [invoicesLoaded]); // Depend on invoicesData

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
    activeInvoices();
    if (!editable) {
      setEditable(true);
    } else {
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
        const formattedData = {
          ...formData,
          payment_due_date: formData.payment_due_date
            ? formData.payment_due_date.split("T")[0]
            : "",
          schedule_date: formData.schedule_date
            ? formData.schedule_date.split("T")[0]
            : "",
        };

        try {
          const res = await CreatePayment(id, formattedData, auth.token);
          if (res.data.success) {
            if (
              formData.mode_of_payment === "online_payment" &&
              formData.schedule_date === ""
            ) {
              const paymentData = {
                purchase_id: id,
                client_id: clientsId,
                gross_amount: parseInt(formData.invoice_amount),
                invoice_id: formData.invoice_id,
                invoice_name: selectedInvoiceName,
                net_amount: netAmount,
                status: "active",
                user_id: auth.userId,
                clientPaysFees: formData.commission_by_customer,
                due_date: formData.payment_due_date,
              };
              await CreatePaymentOrder(
                auth.userId,
                paymentData,
                auth.token
              ).then((res) => {
                setAlertState({
                  show: true,
                  title: "Success",
                  message: res.data.message,
                  type: "success",
                });
                setEditable(false);
              });
            } else {
              setAlertState({
                show: true,
                title: "Success",
                message: res.data.message,
                type: "success",
              });
              setEditable(false);
            }
          }
        } catch (err) {
          setAlertState({
            show: true,
            title: "Error",
            message: err.response?.data?.message || "An error occurred",
            type: "error",
          });
        } finally {
          setModalSpinnerVisible(false);
        }
      }
    }
  }, [id, formData, auth.token]);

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
            {!editable ? "View" : "Edit"} Purchase Detail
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
                  {!editable ? (
                    <TextInput
                      editable={editable}
                      className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                      value={`${formData.invoice_id}`}
                    />
                  ) : (
                    <SelectList
                      setSelected={(val) => {
                        const invoice = invoicesData.find(
                          (c) => c.value === val
                        );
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
                      placeholder={selectedInvoice || "Select a Invoice Id"} // Show selected name
                      boxStyles={{
                        borderColor: "#d1d5db",
                        height: 42,
                        borderRadius: 8,
                        alignItems: "center",
                        paddingVertical: 0,
                      }}
                      dropdownStyles={{ borderColor: "#d1d5db" }}
                    />
                  )}
                </View>
              </View>
              <View className="flex mb-5 flex-row justify-between">
                <View className="w-full">
                  <Text className="mb-1 font-poppins">Client</Text>
                  <TextInput
                    editable={editable}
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
                    editable={editable}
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
                    saveLabelDisabled={!editable}
                    saveLabel="Select"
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
                    saveLabelDisabled={!editable}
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
                  {!editable ? (
                    <TextInput
                      editable={editable}
                      className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                      value={formData.mode_of_payment || ""}
                    />
                  ) : (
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
                      placeholder={selectedMOP || "Select a Payment Mode"} // Show selected name
                      boxStyles={{
                        borderColor: "#d1d5db",
                        height: 42,
                        borderRadius: 8,
                        alignItems: "center",
                        paddingVertical: 0,
                      }}
                      dropdownStyles={{ borderColor: "#d1d5db" }}
                    />
                  )}
                </View>
                {formData.mode_of_payment === "cheque" && (
                  <View className="w-[48%]">
                    <Text className="mb-1 font-poppins">Cheque Number</Text>
                    <TextInput
                      editable={editable}
                      className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                      value={
                        formData.cheque_number
                          ? `${formData.cheque_number}` || ""
                          : ""
                      }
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
                  disabled={!editable}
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
                {editable && (
                  <TouchableOpacity
                    onPress={() => setEditable(false)}
                    className="bg-[#F0F0F0] rounded-lg px-6 py-2"
                  >
                    <Text className="text-black font-poppins font-semibold">
                      Cancel
                    </Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={handleAddPayment}
                  className="bg-primary rounded-lg px-6 py-2"
                >
                  <Text className="text-white font-poppins font-semibold">
                    {editable ? "Save" : "Edit"}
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

export default ViewPayment;
