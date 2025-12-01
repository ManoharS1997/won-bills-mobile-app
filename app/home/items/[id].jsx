/**
 * Author: NowIT Services - WON Apps
 * Date: 2025-03-11
 * Purpose: Handles view and editing of added item.
 */

import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Platform,
  TextInput,
  KeyboardAvoidingView,
  Image,
} from "react-native";
import React, { useEffect, useState, useCallback } from "react";
import { DatePickerInput } from "react-native-paper-dates";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import { itemsFormData } from "@/data/formData/formData";
import Loader from "@/components/common/Loader";
import {
  CreateItem,
  GetItemsByCid,
  UploadItemImg,
} from "@/services/itemServices";
import AlertAwesome from "@/components/common/AlertAwesome";
import { pickImage } from "@/constant/ImageUpload";
import { MaterialIcons } from "@expo/vector-icons";
import Images from "@/constant/Images";

const ItemView = React.memo(() => {
  const router = useRouter();
  const { auth } = useAuth();
  const { id } = useLocalSearchParams();
  const [isModalSpinnerVisible, setModalSpinnerVisible] = useState(false);
  const [editable, setEditable] = React.useState(false);
  const [formData, setFormData] = useState(itemsFormData);
  const [alertState, setAlertState] = useState({
    show: false,
    title: "",
    message: "",
    type: "success",
  });

  const getItemsByCid = useCallback(async () => {
    setModalSpinnerVisible(true);
    await GetItemsByCid(id, auth.token)
      .then((res) => {
        if (res.data.success) {
          setFormData({
            ...formData,
            product_name: res.data.data.product_name || "",
            category: res.data.data.category || "",
            description: res.data.data.description || "",
            valid_from: res.data.data.valid_from || "",
            valid_until: res.data.data.valid_until || "",
            serial_number: res.data.data.serial_number || "",
            value: res.data.data.value || 0,
            total_stock: res.data.data.total_stock || 0,
            in_stock: res.data.data.in_stock || 0,
            discount: res.data.data.discount || 0,
            taxation: res.data.data.taxation || 0,
            tax_amount: res.data.data.tax_amount || 0,
            discount_amount: res.data.data.discount_amount || 0,
            price: res.data.data.price || 0,
            notes: res.data.data.notes || "",
            product_id: res.data.data.product_id || null,
            itemImage: res.data.data.image?.image || `https://eu.ui-avatars.com/api/?name=${res.data.data.product_name}&size=250`,
          });
        } else {
          setFormData(itemsFormData);
        }
      })
      .catch((err) =>
        setAlertState({
          show: true,
          title: "Error",
          message: err.response?.data?.message || "An error occurred",
          type: "error",
        })
      )
      .finally(() => setModalSpinnerVisible(false));
  });

  useEffect(() => {
    getItemsByCid();
  }, []);

  const handleItemImg = async () => {
    const formData = await pickImage();
    if (formData) {
      setModalSpinnerVisible(true);

      await UploadItemImg(id || "", formData, auth.token || "")
        .then((res) => {
          getItemsByCid();
          setAlertState({
            show: true,
            title: "Success",
            message: res.data.message,
            type: "success",
          });
        })
        .catch((err) =>
          setAlertState({
            show: true,
            title: "Error",
            message: err.response?.data?.message || "Something went wrong.",
            type: "error",
          })
        )
        .finally(() => setModalSpinnerVisible(false));
    }
  };

  const handleInputChange = (name, text) => {
    setFormData({
      ...formData,
      [name]: text, // Dynamically update the state based on field name
    });
  };

  const handleAddClient = useCallback(async () => {
    if (!editable) {
      setEditable(true);
    } else {
      setModalSpinnerVisible(true);

      // Ensure dates are formatted correctly before sending
      const formattedData = {
        ...formData,
        valid_from: formData.valid_from
          ? formData.valid_from.split("T")[0]
          : null,
        valid_until: formData.valid_until
          ? formData.valid_until.split("T")[0]
          : null,
      };

      try {
        const res = await CreateItem(id, formattedData, auth.token);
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
  },[editable]);

  return (
    <SafeAreaView className="h-full bg-white">
      <Loader
        setModalSpinnerVisible={setModalSpinnerVisible}
        isModalSpinnerVisible={isModalSpinnerVisible}
      />
      <View className="px-5 py-2.5 h-full custom-1024:px-[5rem] custom-1024:pt-10">
        <View className="flex flex-row border-b border-[#e4e4e4] pb-2.5 justify-between items-center mb-5">
          <TouchableOpacity onPress={() => router.push("/home/items")}>
            <Icon name="keyboard-backspace" size={30} color="#1D61E7" />
          </TouchableOpacity>
          <Text className="text-lg font-poppins text-primary font-bold">
            {!editable ? "View" : "Edit"} Item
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
              contentContainerStyle={{ flexGrow: 1, paddingBottom: 50 }}
              keyboardShouldPersistTaps="handled"
            >
              <View className="flex items-center mb-5">
                <View className="relative w-[90px] h-[90px] rounded-full">
                  <Image
                    source={
                      formData?.itemImage
                        ? { uri: formData.itemImage }
                        : Images.cloudQuestion
                    }
                    className="w-[90px] h-[90px] rounded-full"
                  />
                  {/* Upload Button */}
                  <TouchableOpacity
                    className="absolute right-1 bottom-1 bg-[#007AFF] rounded-2xl p-1"
                    onPress={handleItemImg}
                  >
                    <MaterialIcons name="edit" size={15} color="white" />
                  </TouchableOpacity>
                </View>
              </View>
              <View className="flex mb-5 flex-row justify-between">
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Product Id</Text>
                  <TextInput
                    editable={false}
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={`${formData.product_id}`}
                    onChangeText={(text) =>
                      handleInputChange("product_id", text)
                    }
                  />
                </View>
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Product Name</Text>
                  <TextInput
                    editable={editable}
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
                    editable={editable}
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.category}
                    onChangeText={(text) => handleInputChange("category", text)}
                  />
                </View>
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Serial Number</Text>
                  <TextInput
                    editable={editable}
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
                    editable={editable}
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
                    editable={editable}
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.total_stock?.toString()}
                    onChangeText={(text) =>
                      handleInputChange("total_stock", text)
                    }
                    keyboardType="numeric"
                  />
                </View>
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">In Stock</Text>
                  <TextInput
                    editable={editable}
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.in_stock?.toString()}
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
                      formData.valid_from ? new Date(formData.valid_from) : null
                    }
                    onChange={(d) => {
                      if (d instanceof Date && !isNaN(d)) {
                        setFormData({
                          ...formData,
                          valid_from: d.toISOString().split("T")[0],
                        });
                      }
                    }}
                    inputMode="start"
                    saveLabelDisabled={!editable}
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
                        setFormData({
                          ...formData,
                          valid_until: d.toISOString().split("T")[0],
                        });
                      }
                    }}
                    inputMode="start"
                    saveLabelDisabled={!editable}
                  />
                </View>
              </View>
              <View className="flex mb-5 flex-row justify-between">
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Value</Text>
                  <TextInput
                    editable={editable}
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.value?.toString()}
                    onChangeText={(text) => handleInputChange("value", text)}
                    keyboardType="numeric"
                  />
                </View>
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Discount</Text>
                  <TextInput
                    editable={editable}
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.discount?.toString()}
                    onChangeText={(text) => handleInputChange("discount", text)}
                    keyboardType="numeric"
                  />
                </View>
              </View>
              <View className="flex mb-5 flex-row justify-between">
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Taxation</Text>
                  <TextInput
                    editable={editable}
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.taxation?.toString()}
                    onChangeText={(text) => handleInputChange("taxation", text)}
                    keyboardType="numeric"
                  />
                </View>
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Tax Amount</Text>
                  <TextInput
                    editable={editable}
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.tax_amount?.toString()}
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
                    editable={editable}
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.price?.toString()}
                    onChangeText={(text) => handleInputChange("price", text)}
                    keyboardType="numeric"
                  />
                </View>
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Discount Amount</Text>
                  <TextInput
                    editable={editable}
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.discount_amount?.toString()}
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
                    editable={editable}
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
                  onPress={handleAddClient}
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
        <Text className="text-3xl">Items</Text>
      </View>
      <AlertAwesome alertState={alertState} setAlertState={setAlertState} />
    </SafeAreaView>
  );
});

export default ItemView;
