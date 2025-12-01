/**
 * Author: NowIT Services - WON Apps
 * Date: 2025-03-11
 * Purpose: Handles addition of new item.
 */

import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import React, { useState, useCallback } from "react";
import Icon from "react-native-vector-icons/MaterialIcons";
import { DatePickerInput } from "react-native-paper-dates";
import { ImportData } from "@/services/itemServices";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "@/context/AuthContext";
import Loader from "@/components/common/Loader";
import { itemsFormData } from "@/data/formData/formData";
import { useRouter } from "expo-router";
import AlertAwesome from "@/components/common/AlertAwesome";
import ExcelUploadToJsonItems from "@/components/ExcelToJsonItems";

const addItem = React.memo(() => {
  const router = useRouter();
  const [isModalSpinnerVisible, setModalSpinnerVisible] = useState(false);
  const { auth } = useAuth();
  const [formData, setFormData] = useState(itemsFormData);
  const [alertState, setAlertState] = useState({
    show: false,
    title: "",
    message: "",
    type: "success",
  });

  const handleInputChange = (name, text) => {
    setFormData({
      ...formData,
      [name]: text,
    });
  };

  const handleAddItem = useCallback(async () => {
    setModalSpinnerVisible(true);
    try {
      const res = await ImportData(auth.userId, formData, auth.token);
      if (res.data.success) {
        await AsyncStorage.removeItem("items");
        router.push("/home/items");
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
  });

  return (
    <SafeAreaView className="bg-white h-full">
      <Loader
        setModalSpinnerVisible={setModalSpinnerVisible}
        isModalSpinnerVisible={isModalSpinnerVisible}
      />
      <View className="px-5 py-2.5 custom-1024:px-[5rem] custom-1024:pt-10">
        <View className="flex flex-row border-b pb-2.5 border-[#e4e4e4] justify-between items-center mb-5">
          <TouchableOpacity onPress={() => router.push("/home/items")}>
            <Icon name="keyboard-backspace" size={30} color="#1D61E7" />
          </TouchableOpacity>
          <ExcelUploadToJsonItems
            setModalSpinnerVisible={setModalSpinnerVisible}
          />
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
                <View className="w-full">
                  <Text className="mb-1 font-poppins">Product Name</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.product_name}
                    onChangeText={(text) =>
                      handleInputChange("product_name", text)
                    }
                  />
                </View>
              </View>
              <View className="flex mb-5 flex-row justify-between">
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Category</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.category}
                    onChangeText={(text) => handleInputChange("category", text)}
                  />
                </View>
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Serial Number</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.serial_number}
                    onChangeText={(text) =>
                      handleInputChange("serial_number", text)
                    }
                  />
                </View>
              </View>
              <View className="flex mb-5 flex-row justify-between">
                <View className="w-full">
                  <Text className="mb-1 font-poppins">Description</Text>
                  <TextInput
                    className="w-full h-[6rem] px-2.5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.description}
                    onChangeText={(text) =>
                      handleInputChange("description", text)
                    }
                    textAlignVertical="top"
                    multiline={true} // Enable multiple lines
                    numberOfLines={4}
                  />
                </View>
              </View>
              <View className="flex mb-5 flex-row justify-between">
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Total Stock</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.total_stock}
                    onChangeText={(text) =>
                      handleInputChange("total_stock", text)
                    }
                    keyboardType="numeric"
                  />
                </View>
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">In Stock</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.in_stock}
                    onChangeText={(text) => handleInputChange("in_stock", text)}
                    keyboardType="numeric"
                  />
                </View>
              </View>
              <View className="flex mb-5 flex-row justify-between">
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Valid From</Text>
                  <DatePickerInput
                    locale="en"
                    mode="outlined"
                    withDateFormatInLabel={false}
                    iconSize={22}
                    saveLabel="Select"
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

                        setFormData({
                          ...formData,
                          valid_from: formattedDate,
                        });
                      }
                    }}
                    inputMode="start"
                  />
                </View>
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Valid Until</Text>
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

                        setFormData({
                          ...formData,
                          valid_until: formattedDate,
                        });
                      }
                    }}
                    inputMode="start"
                  />
                </View>
              </View>
              <View className="flex mb-5 flex-row justify-between">
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Value</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.value}
                    onChangeText={(text) => handleInputChange("value", text)}
                    keyboardType="numeric"
                  />
                </View>
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Discount</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.discount}
                    onChangeText={(text) => handleInputChange("discount", text)}
                    keyboardType="numeric"
                  />
                </View>
              </View>
              <View className="flex mb-5 flex-row justify-between">
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Taxation</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.taxation}
                    onChangeText={(text) => handleInputChange("taxation", text)}
                    keyboardType="numeric"
                  />
                </View>
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Tax Amount</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.tax_amount}
                    onChangeText={(text) =>
                      handleInputChange("tax_amount", text)
                    }
                    keyboardType="numeric"
                  />
                </View>
              </View>
              <View className="flex mb-5 flex-row justify-between">
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Price</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.price}
                    onChangeText={(text) => handleInputChange("price", text)}
                    keyboardType="numeric"
                  />
                </View>
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Discount Amount</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.discount_amount}
                    onChangeText={(text) =>
                      handleInputChange("discount_amount", text)
                    }
                    keyboardType="numeric"
                  />
                </View>
              </View>
              <View className="flex mb-5 flex-row justify-between">
                <View className="w-full">
                  <Text className="mb-1 font-poppins">Notes</Text>
                  <TextInput
                    className="w-full h-[6rem] px-2.5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.notes}
                    onChangeText={(text) => handleInputChange("notes", text)}
                    textAlignVertical="top"
                    multiline={true} // Enable multiple lines
                    numberOfLines={4}
                  />
                </View>
              </View>
              <View className="flex flex-row justify-between mt-5">
                <TouchableOpacity
                  onPress={handleAddItem}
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
          width: "100%",
          backgroundColor: "white",
        }}
        className="bg-white w-full flex justify-start items-center"
      >
        <Text className="text-3xl">Items</Text>
      </View>
      <AlertAwesome alertState={alertState} setAlertState={setAlertState} />
    </SafeAreaView>
  );
});

export default addItem;
