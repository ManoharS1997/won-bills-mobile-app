/**
 * Author: NowIT Services - WON Apps
 * Date: 2025-03-11
 * Purpose: Handles addition of new client.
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
import Icon from "react-native-vector-icons/MaterialIcons";
import CountryCodeDropdownPicker from "react-native-dropdown-country-picker";
import { CheckBox } from "@rneui/themed";
import { ImportData } from "@/services/clientServices";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "@/context/AuthContext";
import Loader from "@/components/common/Loader";
import { clientFormData } from "@/data/formData/formData";
import { useRouter } from "expo-router";
import AlertAwesome from "@/components/common/AlertAwesome";
import { debounce } from "lodash";
import ExcelUploadToJson from "@/components/ExcelToJson";

const addClient = React.memo(() => {
  const router = useRouter();
  //const { isClientId } = useLocalSearchParams();
  const [isModalSpinnerVisible, setModalSpinnerVisible] = useState(false);
  const { auth } = useAuth();
  const [selected, setSelected] = useState("+91"); // Or default value as per your need
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [formData, setFormData] = useState(clientFormData);
  const [alertState, setAlertState] = useState({
    show: false,
    title: "",
    message: "",
    type: "success",
  });
  const [selectedWork, setSelectedWork] = useState("+91"); // Or default value as per your need
  const [phoneWork, setPhoneWork] = useState("");
  const [countryWork, setCountryWork] = useState("");
  const [checked, setChecked] = React.useState(false);
  const handleChange = () => setChecked(!checked);

  const handleInputChange = (name, text) => {
    setFormData({
      ...formData,
      [name]: text,
    });
  };

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      mobile_number: {
        ...prev.mobile_number,
        number: phone,
        countryCode: country.code || "IN",
        dialCode: selected,
      },
      work_number: {
        ...prev.work_number,
        number: phoneWork,
        countryCode: countryWork.code || "IN",
        dialCode: selectedWork,
      },
    }));
  }, [phone, phoneWork]);

  const handleAddressChange = (parentKey, text, childKey) => {
    setFormData((prev) => ({
      ...prev,
      [parentKey]: {
        ...prev[parentKey],
        [childKey]: text,
      },
    }));
  };

  const getZipCodeData = useCallback(
    debounce(async (zip) => {
      if (zip.length !== 6) return;
      setModalSpinnerVisible(true);
      try {
        const response = await fetch(
          `http://api.postalpincode.in/pincode/${zip}`
        );
        if (!response.ok) throw new Error("Invalid Postal Code");
        const data = await response.json();
        const postOfficeData = data[0]?.PostOffice?.[0];
        if (postOfficeData) {
          setFormData((prev) => ({
            ...prev,
            office_address: {
              ...prev.office_address,
              city: postOfficeData.Block || "",
              province: postOfficeData.Circle || "",
              country: postOfficeData.Country || "",
            },
          }));
        } else {
          setAlertState({
            show: true,
            title: "Error",
            message: "Invalid Postal code or no data found",
            type: "error",
          });
        }
      } catch {
        setAlertState({
          show: true,
          title: "Error",
          message: "Postal code not found",
          type: "error",
        });
      } finally {
        setModalSpinnerVisible(false);
      }
    }, 500),
    []
  );

  useEffect(() => {
    getZipCodeData(formData.office_address.zip_code);
  }, [formData.office_address.zip_code]);

  useEffect(() => {
    if (checked) {
      setFormData((prev) => ({
        ...prev,
        billing_address: { ...prev.office_address },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        billing_address: {
          phone_number: "",
          flat_no: "",
          street_name: "",
          zip_code: "",
          city: "",
          province: "",
          country: "",
        },
      }));
    }
  }, [checked]);

  const handleAddClient = useCallback(async () => {
    setModalSpinnerVisible(true);
    try {
      const res = await ImportData(auth.userId, formData, auth.token);

      if (res.data.success) {
        await AsyncStorage.removeItem("client");
        router.push("/home/client");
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
      <StatusBar barStyle="dark-content" />
      <Loader
        setModalSpinnerVisible={setModalSpinnerVisible}
        isModalSpinnerVisible={isModalSpinnerVisible}
      />
      <View className="px-5 py-2.5 custom-1024:px-[5rem] custom-1024:pt-10">
        <View className="flex flex-row border-b pb-2.5 border-[#e4e4e4] justify-between items-center mb-5">
          <TouchableOpacity onPress={() => router.push("/home/client")}>
            <Icon name="keyboard-backspace" size={30} color="#1D61E7" />
          </TouchableOpacity>
          <ExcelUploadToJson setModalSpinnerVisible={setModalSpinnerVisible} />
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
                  <Text className="mb-1 font-poppins">Client Name</Text>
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
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Trading Name</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.trading_name}
                    onChangeText={(text) =>
                      handleInputChange("trading_name", text)
                    }
                  />
                </View>
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Registration Number</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.registration_number}
                    onChangeText={(text) =>
                      handleInputChange("registration_number", text)
                    }
                  />
                </View>
              </View>
              <View className="flex mb-5 flex-row justify-between">
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Email</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.email}
                    onChangeText={(text) => handleInputChange("email", text)}
                  />
                </View>
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">GST Number</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.gst_reference}
                    onChangeText={(text) =>
                      handleInputChange("gst_reference", text)
                    }
                  />
                </View>
              </View>
              <ScrollView
                horizontal
                style={{
                  width: "100%",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <View className="w-full mb-5">
                  <Text className="mb-1 font-poppins">Work Number</Text>
                  <CountryCodeDropdownPicker
                    selected={selectedWork}
                    setSelected={setSelectedWork}
                    phone={phoneWork}
                    setCountryDetails={setCountryWork}
                    setPhone={(value) => {
                      if (/^[0-9]*$/.test(value)) {
                        const trimmedValue = value.slice(0, 10); // Prevents any more than 10 digits
                        setPhoneWork(trimmedValue);
                      }
                    }}
                    countryCodeContainerStyles={{
                      paddingVertical: 11,
                    }}
                    phoneStyles={{ paddingVertical: 11, flex: 1 }}
                    searchStyles={{ paddingVertical: 10 }}
                    countryCodeTextStyles={{ fontSize: 11 }}
                  />
                </View>
              </ScrollView>
              <ScrollView
                horizontal
                style={{
                  width: "100%",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <View className="w-full mb-5">
                  <Text className="mb-1 font-poppins">Mobile Number</Text>
                  <CountryCodeDropdownPicker
                    selected={selected}
                    setSelected={setSelected}
                    phone={phone}
                    setPhone={(value) => {
                      if (/^[0-9]*$/.test(value)) {
                        const trimmedValue = value.slice(0, 10); // Prevents any more than 10 digits
                        setPhone(trimmedValue);
                      }
                    }}
                    setCountryDetails={setCountry}
                    countryCodeContainerStyles={{ paddingVertical: 11 }}
                    phoneStyles={{ paddingVertical: 11 }}
                    searchStyles={{ paddingVertical: 10 }}
                    countryCodeTextStyles={{ fontSize: 11 }}
                  />
                </View>
              </ScrollView>

              {/* Date of Birth and Notes */}
              <View className="flex flex-row justify-between">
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

              <Text className="text-lg font-poppins font-medium my-5">
                Office Address
              </Text>

              {/* Address Details */}
              <View className="flex mb-5 flex-row justify-between">
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Street Name</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.office_address.street_name}
                    onChangeText={(text) =>
                      handleAddressChange("office_address", text, "street_name")
                    }
                  />
                </View>
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Flat/Door No.</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.office_address.flat_no}
                    onChangeText={(text) =>
                      handleAddressChange("office_address", text, "flat_no")
                    }
                  />
                </View>
              </View>

              {/* City, State, Country, and Zip Code */}
              <View className="flex mb-5 flex-row justify-between">
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Zip Code</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.office_address.zip_code}
                    onChangeText={(text) =>
                      handleAddressChange("office_address", text, "zip_code")
                    }
                  />
                </View>
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">City</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.office_address.city}
                    onChangeText={(text) =>
                      handleAddressChange("office_address", text, "city")
                    }
                  />
                </View>
              </View>

              <View className="flex mb-5 flex-row justify-between">
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">State</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.office_address.province}
                    onChangeText={(text) =>
                      handleAddressChange("office_address", text, "province")
                    }
                  />
                </View>
                <View className="w-[48%]">
                  <Text className="mb-1 font-poppins">Country</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                    value={formData.office_address.country}
                    onChangeText={(text) =>
                      handleAddressChange("office_address", text, "country")
                    }
                  />
                </View>
              </View>

              <View className="my-5 flex flex-row items-center justify-between">
                <Text className="text-lg font-poppins font-medium">
                  Billing Address
                </Text>
                <View className="flex flex-row items-center">
                  <Text className="font-poppins">Same as Office Address</Text>
                  <CheckBox
                    checked={checked}
                    onPress={handleChange}
                    containerStyle={{
                      margin: 0,
                      padding: 0,
                      marginLeft: 0,
                    }}
                    iconType="material-community"
                    checkedIcon="checkbox-outline"
                    uncheckedIcon={"checkbox-blank-outline"}
                  />
                </View>
              </View>

              {!checked && (
                <>
                  <View className="flex mb-5 flex-row justify-between">
                    <View className="w-[48%]">
                      <Text className="mb-1 font-poppins">Street Name</Text>
                      <TextInput
                        className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                        value={formData.billing_address.street_name}
                        onChangeText={(text) =>
                          handleAddressChange(
                            "billing_address",
                            text,
                            "street_name"
                          )
                        }
                      />
                    </View>
                    <View className="w-[48%]">
                      <Text className="mb-1 font-poppins">Flat/Door No.</Text>
                      <TextInput
                        className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                        value={formData.billing_address.flat_no}
                        onChangeText={(text) =>
                          handleAddressChange(
                            "billing_address",
                            text,
                            "flat_no"
                          )
                        }
                      />
                    </View>
                  </View>

                  {/* City, State, Country, and Zip Code */}
                  <View className="flex mb-5 flex-row justify-between">
                    <View className="w-[48%]">
                      <Text className="mb-1 font-poppins">Zip Code</Text>
                      <TextInput
                        className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                        value={formData.billing_address.zip_code}
                        onChangeText={(text) =>
                          handleAddressChange(
                            "billing_address",
                            text,
                            "zip_code"
                          )
                        }
                      />
                    </View>
                    <View className="w-[48%]">
                      <Text className="mb-1 font-poppins">City</Text>
                      <TextInput
                        className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                        value={formData.billing_address.city}
                        onChangeText={(text) =>
                          handleAddressChange("billing_address", text, "city")
                        }
                      />
                    </View>
                  </View>

                  <View className="flex mb-5 flex-row justify-between">
                    <View className="w-[48%]">
                      <Text className="mb-1 font-poppins">State</Text>
                      <TextInput
                        className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                        value={formData.billing_address.province}
                        onChangeText={(text) =>
                          handleAddressChange(
                            "billing_address",
                            text,
                            "province"
                          )
                        }
                      />
                    </View>
                    <View className="w-[48%]">
                      <Text className="mb-1 font-poppins">Country</Text>
                      <TextInput
                        className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                        value={formData.billing_address.country}
                        onChangeText={(text) =>
                          handleAddressChange(
                            "billing_address",
                            text,
                            "country"
                          )
                        }
                      />
                    </View>
                  </View>
                </>
              )}
              <View className="flex flex-row justify-between">
                <TouchableOpacity
                  onPress={handleAddClient}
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
        <Text className="text-3xl">Clients</Text>
      </View>
      <AlertAwesome alertState={alertState} setAlertState={setAlertState} />
    </SafeAreaView>
  );
});

export default addClient;
