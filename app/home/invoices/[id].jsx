/**
 * Author: NowIT Services - WON Apps
 * Date: 2025-03-11
 * Purpose: Handles view and editing of added invoice.
 */

import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
  Platform,
  TextInput,
  KeyboardAvoidingView,
  StatusBar,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import Loader from "@/components/common/Loader";
import AlertAwesome from "@/components/common/AlertAwesome";
import React, { useEffect, useState, useCallback } from "react";
import { DatePickerInput } from "react-native-paper-dates";
import { invoiceFormData } from "@/data/formData/formData";
import { SelectList } from "react-native-dropdown-select-list";
import { ActiveClients } from "@/services/clientServices";
import { ActiveItems } from "@/services/itemServices";
import { CreateInvoice, GetInvoicesByCid } from "@/services/invoiceServices";
import { useAuth } from "@/context/AuthContext";
import { useLocalSearchParams, useRouter } from "expo-router";

const InvoicesView = React.memo(() => {
  const router = useRouter();
  const [editable, setEditable] = React.useState(false);

  const { auth } = useAuth();
  const { id } = useLocalSearchParams();
  const [alertState, setAlertState] = useState({
    show: false,
    title: "",
    message: "",
    type: "success",
  });
  const [isModalSpinnerVisible, setModalSpinnerVisible] = useState(false);
  const [formData, setFormData] = useState(invoiceFormData);
  const [clientsData, setClientsData] = useState([]);
  const [itemsData, setItemsData] = useState([]);

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      invoice_id: id,
    }));
  }, [id]);

  const findClientById = (id, clientsData) => {
    return clientsData.find((client) => client.id === id.toString()) || null;
  };

  const getInvoicesByCid = useCallback(async () => {
    try {
      setModalSpinnerVisible(true);
      const res = await GetInvoicesByCid(id, auth.token);

      if (res.data.success) {
        const apiData = res.data.data || {};

        setFormData((prev) => ({
          ...prev,
          invoice_name: apiData.invoice_name || "",
          client: apiData.client || "",
          due_date: apiData.due_date || "",
          valid_from: apiData.valid_from || "",
          valid_until: apiData.valid_until || "",
          quantity: apiData.quantity || 0,
          net_amount: parseFloat(apiData.net_amount) || 0,
          taxation: apiData.taxation ? parseFloat(apiData.taxation) : 0,
          total_tax_amount: parseFloat(apiData.total_tax_amount) || 0,
          gross_amount: parseFloat(apiData.gross_amount) || 0,
          items: apiData.items || [],
        }));

        const clientLabel =
          findClientById(apiData.client, clientsData)?.label || "Unknown";
        setSelectedClient(clientLabel);

        // Ensure product removal only happens when items exist
        if (apiData.items?.length) {
          const productIds = apiData.items.map((item) => item.product_id);
          setSelectedProducts((prev) => [
            ...prev,
            ...productIds.filter((id) => !prev.includes(id)),
          ]);
        }
      } else {
        setFormData(invoiceFormData);
      }
    } catch (error) {
      setAlertState({
        show: true,
        title: "Error",
        message: error.response?.data?.message || "An error occurred",
        type: "error",
      });
    } finally {
      setModalSpinnerVisible(false);
    }
  }, [
    id,
    auth.token,
    clientsData,
    invoiceFormData,
    setFormData,
    setSelectedClient,
    setSelectedProducts,
    setModalSpinnerVisible,
    setAlertState,
  ]);

  useEffect(() => {
    getInvoicesByCid();
  }, []);

  const activeClients = useCallback(async () => {
    await ActiveClients(auth.userId, auth.token)
      .then((res) => {
        if (res.data.success) {
          const clientDropdownData = res.data.data.map((client) => ({
            label: client.client_name,
            value: client.client_name,
            id: client.client_id.toString(),
          }));
          setClientsData(clientDropdownData);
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
  });

  const activeItems = useCallback(async () => {
    await ActiveItems(auth.userId, auth.token)
      .then((res) => {
        if (res.data.success) {
          const transformedProducts = res.data.data.map((product) => ({
            product_id: product.product_id,
            product_name: product.product_name,
            category: product.category,
            description: product.description,
            valid_from: product.valid_from,
            valid_until: product.valid_until,
            serial_number: product.serial_number,
            value: `${product.product_name} (${product.product_id})`,
            total_stock: product.total_stock,
            in_stock: product.in_stock,
            discount: product.discount,
            taxation: product.taxation,
            discount_amount: product.discount_amount,
            tax_amount: product.tax_amount,
            price: product.price,
            notes: product.notes,
            created_date: product.created_date,
            last_modified_date: product.last_modified_date,
            image: product.image,
            status: product.status,
            product_number: product.product_number,
            vendor_id: product.vendor_id,
            quantity: 1, // Default quantity set to 1
          }));

          setItemsData(transformedProducts);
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
  });

  useEffect(() => {
    (async () => {
      setModalSpinnerVisible(true);
      try {
        await Promise.all([activeClients(), activeItems()]);
      } finally {
        setModalSpinnerVisible(false);
      }
    })();
  }, []);

  const [selectedProducts, setSelectedProducts] = useState([]);
  const [dropdownData, setDropdownData] = useState([]);

  const handleAddProduct = (productId) => {
    const extractedProductId = parseInt(productId.match(/\((\d+)\)$/)?.[1], 10);

    if (isNaN(extractedProductId)) return;

    const product = itemsData.find((p) => p.product_id === extractedProductId);
    if (!product) return;

    if (selectedProducts.includes(product.product_id)) return;

    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          ...product,
          quantity: 1,
          total: product.price,
        },
      ],
    }));

    setSelectedProducts((prev) => [...prev, product.product_id]);
  };

  useEffect(() => {
    const availableProducts = itemsData.filter(
      (item) => !selectedProducts.includes(item.product_id)
    );

    setDropdownData(
      availableProducts.map((item) => ({
        value: `${item.product_name} (${item.product_id})`,
        key: `${item.product_id}`,
      }))
    );
  }, [selectedProducts, itemsData]);

  const handleQuantityChange = (id, type) => {
    setFormData((prev) => {
      const updatedList = prev.items.map((item) => {
        if (item.product_id === id) {
          let newQty =
            type === "increase" ? item.quantity + 1 : item.quantity - 1;
          newQty = Math.max(newQty, 1); // Ensure quantity is at least 1
          return { ...item, quantity: newQty, total: newQty * item.price };
        }
        return item;
      });
      return { ...prev, items: updatedList };
    });
  };

  const handleDeleteProduct = (id) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.product_id !== id),
    }));

    setSelectedProducts((prev) => prev.filter((productId) => productId !== id));
  };

  const handleInputChange = (name, text) => {
    setFormData((prev) => ({
      ...prev, // Use previous state to avoid unnecessary re-renders
      [name]: text,
    }));
  };

  const [selectedClient, setSelectedClient] = useState("");

  useEffect(() => {
    // Calculate total quantity
    const totalQuantity = formData.items.reduce(
      (sum, item) => sum + item.quantity,
      0
    );

    // Calculate total amount before tax & discount (net amount)
    const totalAmount = formData.items.reduce(
      (acc, item) => acc + item.total,
      0
    );

    // Calculate total tax amount
    const totalTaxAmount = formData.items.reduce((acc, item) => {
      const tax =
        item.price * (parseFloat(item.taxation) / 100) * item.quantity;
      return acc + tax;
    }, 0);

    // Calculate total discount amount
    const totalDiscountAmount = formData.items.reduce((acc, item) => {
      const discount =
        item.price * (parseFloat(item.discount) / 100) * item.quantity;
      return acc + discount;
    }, 0);

    // Calculate gross amount after applying tax & discount
    const grossAmount = totalAmount + totalTaxAmount - totalDiscountAmount;

    // Update form data
    setFormData((prev) => ({
      ...prev,
      quantity: totalQuantity,
      net_amount: totalAmount.toFixed(1), // Amount before tax & discount
      total_tax_amount: totalTaxAmount.toFixed(1),
      gross_amount: grossAmount.toFixed(1), // Amount after tax & discount
    }));
  }, [formData.items]);

  const handleAddClient = useCallback(async () => {
    if (!editable) {
      setEditable(true);
    } else {
      setModalSpinnerVisible(true);
      const formattedData = {
        ...formData,
        valid_from: formData.valid_from
          ? formData.valid_from.split("T")[0]
          : null,
        valid_until: formData.valid_until
          ? formData.valid_until.split("T")[0]
          : null,
        due_date: formData.due_date ? formData.due_date.split("T")[0] : null,
      };
      try {
        const res = await CreateInvoice(id, formattedData, auth.token);
        if (res.data.success) {
          setAlertState({
            show: true,
            title: "Success",
            message: res.data.message,
            type: "success",
          });
          setEditable(false);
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
  });

  return (
    <SafeAreaView className="h-full bg-white">
      <StatusBar barStyle="dark-content" />
      <Loader
        setModalSpinnerVisible={setModalSpinnerVisible}
        isModalSpinnerVisible={isModalSpinnerVisible}
      />
      <View className="px-5 py-2.5 h-full custom-1024:px-[5rem] custom-1024:pt-10">
        <View className="flex flex-row border-b border-[#e4e4e4] pb-2.5 justify-between items-center mb-5">
          <TouchableOpacity onPress={() => router.push("/home/invoices")}>
            <Icon name="keyboard-backspace" size={30} color="#1D61E7" />
          </TouchableOpacity>
          <Text className="text-lg font-poppins text-primary font-bold">
            {!editable ? "View" : "Edit"} Invoice
          </Text>
        </View>
        <View className="h-[90%]">
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            keyboardVerticalOffset={100}
          >
            <View>
              <View className="flex mb-5 flex-row justify-between">
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Invoice Id</Text>
                  <TextInput
                    editable={false}
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.invoice_id}
                    onChangeText={(text) =>
                      handleInputChange("invoice_id", text)
                    }
                  />
                </View>
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Client Name</Text>
                  {!editable ? (
                    <TextInput
                      editable={editable}
                      className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                      value={`${
                        findClientById(formData.client, clientsData)?.label ||
                        "Unknown"
                      }`}
                    />
                  ) : (
                    <SelectList
                      setSelected={(val) => {
                        const client = clientsData.find((c) => c.value === val);
                        if (client) {
                          setSelectedClient(client.label); // Store Name
                          handleInputChange("client", client.id); // Save ID in Form Data
                        }
                      }}
                      data={clientsData}
                      save="value"
                      placeholder={selectedClient || "Select a Client"} // Show selected name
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
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Invoice Name</Text>
                  <TextInput
                    editable={editable}
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.invoice_name}
                    onChangeText={(text) =>
                      handleInputChange("invoice_name", text)
                    }
                  />
                </View>
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Due Date</Text>
                  <DatePickerInput
                    locale="en"
                    mode="outlined"
                    saveLabel="Select"
                    saveLabelDisabled={!editable}
                    withDateFormatInLabel={false}
                    iconSize={22}
                    iconStyle={{ marginBottom: 0, paddingBottom: 0 }}
                    style={{
                      height: 30,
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
                    inputMode="start"
                    value={
                      formData.due_date ? new Date(formData.due_date) : null
                    }
                    onChange={(d) => {
                      if (d instanceof Date && !isNaN(d)) {
                        const formattedDate = `${d.getFullYear()}-${String(
                          d.getMonth() + 1
                        ).padStart(2, "0")}-${String(d.getDate()).padStart(
                          2,
                          "0"
                        )}`;

                        setFormData((prev) => ({
                          ...prev,
                          due_date: formattedDate,
                        }));
                      }
                    }}
                  />
                </View>
              </View>
              <View className="flex mb-10 flex-row justify-between">
                <View className="w-[48%]">
                  <Text className="mb-7 font-poppins">Start Date</Text>
                  <DatePickerInput
                    locale="en"
                    mode="outlined"
                    saveLabel="Select"
                    saveLabelDisabled={!editable}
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
                    inputMode="start"
                    value={
                      formData.valid_from ? new Date(formData.valid_from) : null
                    }
                    onChange={(d) => {
                      if (d instanceof Date && !isNaN(d)) {
                        const formattedDate = `${d.getFullYear()}-${String(
                          d.getMonth() + 1
                        ).padStart(2, "0")}-${String(d.getDate()).padStart(
                          2,
                          "0"
                        )}`;

                        setFormData((prev) => ({
                          ...prev,
                          valid_from: formattedDate,
                        }));
                      }
                    }}
                  />
                </View>
                <View className="w-[48%]">
                  <Text className="mb-7 font-poppins">End Date</Text>
                  <DatePickerInput
                    locale="en"
                    mode="outlined"
                    saveLabel="Select"
                    saveLabelDisabled={!editable}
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
                    inputMode="start"
                    value={
                      formData.valid_until
                        ? new Date(formData.valid_until)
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

                        setFormData((prev) => ({
                          ...prev,
                          valid_until: formattedDate,
                        }));
                      }
                    }}
                  />
                </View>
              </View>

              {/* Product Dropdown */}
              <View className={`w-full mb-5 relative`}>
                <Text className="mb-1 font-poppins">Item</Text>
                {editable && (
                  <SelectList
                    key={dropdownData.length}
                    setSelected={(val) => handleAddProduct(val)}
                    data={dropdownData}
                    save="value"
                    placeholder={"Select a Product" || ""}
                    boxStyles={{
                      borderColor: "#d1d5db",
                      alignItems: "center",
                      paddingVertical: 0,
                      height: 42,
                      borderRadius: 8,
                    }}
                    dropdownStyles={{ borderColor: "#d1d5db" }}
                  />
                )}
              </View>
            </View>
            <FlatList
              keyboardShouldPersistTaps="handled"
              data={formData.items}
              keyExtractor={(item, index) => `${item.product_id}-${index}`}
              ListHeaderComponent={() => (
                <View className="flex-row w-full justify-between items-center p-2 border-b-2 border-gray-400 bg-gray-200">
                  <Text className="font-bold text-black w-1/5">Product</Text>
                  <Text className="font-bold text-black w-1/5 text-center">
                    Price
                  </Text>
                  <Text className="font-bold text-black w-1/5 text-center">
                    Quantity
                  </Text>
                  <Text className="font-bold text-black w-1/5 text-right">
                    Total
                  </Text>
                  {editable && (
                    <Text className="font-bold text-black w-1/5 text-right">
                      Action
                    </Text>
                  )}
                </View>
              )}
              renderItem={({ item }) => {
                // Calculate discount and tax
                const discountAmount =
                  item.price *
                  (parseFloat(item.discount) / 100) *
                  item.quantity;
                const taxAmount =
                  item.price *
                  (parseFloat(item.taxation) / 100) *
                  item.quantity;

                // Calculate final total after applying tax & discount
                const finalTotal =
                  item.price * item.quantity + taxAmount - discountAmount;

                return (
                  <View className="flex-row w-full justify-between items-center p-2 border-b border-gray-300">
                    <Text className="w-1/5">{item.product_name}</Text>
                    <Text className="w-1/5 text-center">₹ {item.price}</Text>
                    <View className="flex-row gap-2.5 items-center w-1/5 justify-center">
                      <TouchableOpacity
                        onPress={() =>
                          handleQuantityChange(item.product_id, "decrease")
                        }
                      >
                        <Text className="text-lg font-bold text-red-600">
                          -
                        </Text>
                      </TouchableOpacity>
                      <Text>{item.quantity}</Text>
                      <TouchableOpacity
                        onPress={() =>
                          handleQuantityChange(item.product_id, "increase")
                        }
                      >
                        <Text className="text-lg font-bold text-green-600">
                          +
                        </Text>
                      </TouchableOpacity>
                    </View>
                    <Text className="w-1/5 text-right">
                      ₹ {finalTotal.toFixed(2)}
                    </Text>
                    {editable && (
                      <View className="w-1/5 flex-row justify-end items-center">
                        <TouchableOpacity
                          onPress={() => handleDeleteProduct(item.product_id)}
                        >
                          <Icon name="delete" color={"red"} size={20} />
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                );
              }}
              ListFooterComponent={() => (
                <View className="border-t border-gray-300 pt-2.5">
                  <View className="justify-between flex flex-row items-center mt-10">
                    <View>
                      <Text className="font-poppins text-primary font-medium">
                        No. of Items:{" "}
                        <Text className="text-black text-sm">
                          {formData.quantity}
                        </Text>
                      </Text>
                      <Text className="font-poppins text-primary font-medium">
                        Total Tax Amount:{" "}
                        <Text className="text-black text-sm">
                          ₹ {formData.total_tax_amount}
                        </Text>
                      </Text>
                    </View>
                    <View>
                      <Text className="font-poppins text-primary font-medium">
                        Net Amount:{" "}
                        <Text className="text-black text-sm">
                          ₹ {formData.net_amount}
                        </Text>
                      </Text>
                      <Text className="font-poppins text-primary font-medium">
                        Gross Amount:{" "}
                        <Text className="text-black text-sm">
                          ₹ {formData.gross_amount}
                        </Text>
                      </Text>
                    </View>
                  </View>
                  <View className="flex flex-row justify-between mt-5">
                    {editable && (
                      <TouchableOpacity
                        onPress={() => {
                          setEditable(false);
                          getInvoicesByCid();
                        }}
                        className="bg-[#F0F0F0] rounded-lg px-6 py-2"
                      >
                        <Text className="text-black font-poppins font-semibold">
                          Cancel
                        </Text>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity
                      onPress={handleAddClient}
                      className="bg-primary rounded-lg px-6 py-2"
                    >
                      <Text className="text-white font-poppins font-semibold">
                        {editable ? "Save" : "Edit"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
              nestedScrollEnabled
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingBottom: 50,
              }}
            />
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
        <Text className="text-3xl">Invoices</Text>
      </View>
      <AlertAwesome alertState={alertState} setAlertState={setAlertState} />
    </SafeAreaView>
  );
});

export default InvoicesView;
