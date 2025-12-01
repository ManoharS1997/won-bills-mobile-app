/**
 * Author: NowIT Services - WON Apps
 * Date: 2025-03-11
 * Purpose: Handles adding of business profile.
 */

import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Modal,
  Animated,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import images from "@/constant/Images";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SelectList } from "react-native-dropdown-select-list";
import {
  companyTypes,
  industryTypes,
  allSubCategories,
} from "@/data/BusinessDropDownFields";
import { CheckBox } from "@rneui/themed";
import { Ionicons } from "@expo/vector-icons";
import * as WebBrowser from "expo-web-browser";
import {
  CreatePaymentLink,
  RegisterUser,
  PaymentStatus,
} from "@/services/authServices";
import AlertAwesome from "@/components/common/AlertAwesome";
import Loader from "@/components/common/Loader";

type CategoryKey =
  | "Financial Services"
  | "Education"
  | "Healthcare"
  | "Utilities"
  | "Government"
  | "Logistics"
  | "Tours And Travel"
  | "Transport"
  | "Ecommerce"
  | "Food"
  | "It And Software"
  | "Gaming"
  | "Media And Entertainment"
  | "Services"
  | "Housing"
  | "Not For Profit"
  | "Social";

const businessProfile = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const modalSlideAnim = useRef(new Animated.Value(0)).current;
  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [isModalSpinnerVisible, setModalSpinnerVisible] = useState(false);
  const [alertState, setAlertState] = useState({
    show: false,
    title: "",
    message: "",
    type: "success",
  });
  const openModal = () => {
    setModalVisible(true);
    Animated.timing(modalSlideAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const closeModal = () => {
    Animated.timing(modalSlideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setModalVisible(false);
    });
  };

  const [formData, setFormData] = useState({
    full_name: "",
    phone: { number: "", countryCode: "", dialCode: "" },
    email: "",
    password: "",
    confirm_password: "",
    company_details: {
      company_name: "",
      company_number: "",
      company_tax_number: "",
      company_type: "",
      company_category: "",
      company_subcategory: "",
      country: "",
      province: "",
      city: "",
      postcode: "",
    },
    profile_picture: "",
    timezone: "",
    agreed_to_terms: false,
    isPaid: false,
  });

  useEffect(() => {
    const getData = async () => {
      const data = await AsyncStorage.getItem("formData");
      if (data) setFormData(JSON.parse(data));
    };
    getData();
  }, []);

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => {
      const keys = field.split(".");
      let updatedForm = { ...prev };
      let temp: any = updatedForm;

      keys.forEach((key, index) => {
        if (index === keys.length - 1) {
          temp[key] = value;
        } else {
          temp[key] = temp[key] ? { ...temp[key] } : {};
          temp = temp[key];
        }
      });

      return updatedForm;
    });
  };

  const getZipCodeData = async () => {
    setModalSpinnerVisible(true);
    try {
      const response = await fetch(
        `http://api.postalpincode.in/pincode/${formData.company_details.postcode}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
  
      const data = await response.json();
  
      if (data && data[0]?.PostOffice && data[0].PostOffice.length > 0) {
        const postOffice = data[0].PostOffice[0];
        setFormData((prevState) => ({
          ...prevState,
          company_details: {
            ...prevState.company_details,
            city: postOffice.Block || "",
            province: postOffice.Circle || "",
            country: postOffice.Country || "",
          },
        }));
      } else {
        Alert.alert("Invalid Postal code");
      }
    } catch (error) {
      console.error("Error fetching pincode data:", error);
      Alert.alert("Error fetching pincode data");
    } finally {
      setModalSpinnerVisible(false);
    }
  };
  

  useEffect(() => {
    if (formData.company_details.postcode.length === 6) {
      getZipCodeData();
    } else if (formData.company_details.postcode.length === 0) {
      setFormData((prevState) => ({
        ...prevState,
        company_details: {
          ...prevState.company_details,
          city: "",
          province: "",
          country: "",
        },
      }));
    }
  }, [formData.company_details.postcode]);

  const handleCheckChange = () =>
    setFormData({
      ...formData,
      agreed_to_terms: !formData.agreed_to_terms, // Dynamically update the state based on field name
    });

  const onProceedToPay = async (userId: any) => {
    setIsLoading(true);
    try {
      const response = await CreatePaymentLink({
        amount: 1,
        email: formData.email,
        contact: formData.phone.number,
        userId: userId,
      });

      const paymentLink = response.data;

      const browserResult = await WebBrowser.openBrowserAsync(
        paymentLink.short_url
      );

      if (browserResult.type === "cancel" || browserResult.type === "dismiss") {
        setAlertState({
          show: true,
          title: "Payment Cancelled",
          message: "You closed the payment window. Redirecting to home.",
          type: "warning",
        });
        setIsLoading(false);
        router.push("/");
        return;
      }

      const interval = setInterval(async () => {
        try {
          const statusResponse = await PaymentStatus(paymentLink.id);
          const status = statusResponse.data;

          clearInterval(interval);
          setIsLoading(false);

          if (status.status === "paid") {
            setAlertState({
              show: true,
              title: "Success",
              message: "Payment successful 😄",
              type: "success",
            });
          } else {
            setAlertState({
              show: true,
              title: "Payment Failed",
              message: "Payment was not completed. Redirecting to home.",
              type: "error",
            });
          }
          router.push("/");
        } catch (statusError) {
          clearInterval(interval);
          setIsLoading(false);
          setAlertState({
            show: true,
            title: "Error",
            message: "Something went wrong.",
            type: "error",
          });
          router.push("/");
          closeModal();
        }
      }, 2000);
    } catch (error: any) {
      setAlertState({
        show: true,
        title: "Error",
        message: error.message || "Something went wrong.",
        type: "error",
      });
      setIsLoading(false);
      router.push("/");
      closeModal();
    }
  };

  const handleRegister = async () => {
    if (selectedPlan === "paid") {
      setIsLoading(true);
      if (formData.agreed_to_terms) {
        try {
          const res = await RegisterUser(formData);
          if (res.data.success) {
            const userId = res.data.userId;
            await onProceedToPay(userId);
          } else {
            Alert.alert(res.data.message);
            router.push("/");
            closeModal();
          }
        } catch (err: any) {
          Alert.alert(err.response.data.message);
        } finally {
          setIsLoading(false);
        }
      } else {
        Alert.alert("Please accept Terms & Conditions");
      }
    } else {
      setIsLoading(true);
      if (formData.agreed_to_terms) {
        try {
          const res = await RegisterUser(formData);
          if (res.data.success) {
            router.push("/");
            closeModal();
          } else {
            Alert.alert(res.data.message);
            router.push("/");
            closeModal();
          }
        } catch (err: any) {
          Alert.alert(err.response.data.message);
        } finally {
          setIsLoading(false);
        }
      } else {
        Alert.alert("Please accept Terms & Conditions");
      }
    }
  };

  const selectPlan = (plan: any) => {
    setSelectedPlan(plan);
  };

  useEffect(() => {
    if (selectedPlan === "paid") {
      setFormData((prev) => ({
        ...prev,
        isPaid: true,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        isPaid: false,
      }));
    }
  }, [selectedPlan]);

  return (
    <SafeAreaView className="flex-1 h-full bg-white">
      <StatusBar barStyle="dark-content" backgroundColor="transparent" />
      <Loader
        setModalSpinnerVisible={setModalSpinnerVisible}
        isModalSpinnerVisible={isModalSpinnerVisible}
      />
      <TouchableOpacity
        onPress={() => router.push("/auth/register")}
        className="absolute top-[5%] left-[5%] z-50 custom-380:top-[2%]"
      >
        <Icon name="keyboard-backspace" size={40} color="#1D61E7" />
      </TouchableOpacity>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View className="h-full py-[5rem] relative">
          <View className="flex pb-5 justify-center flex-row items-center gap-5">
            <Image
              className="h-[5.6rem] w-20 rounded-lg"
              source={images.icon}
            />
            <View>
              <Text className="text-[2.5rem] font-semibold font-poppins">
                Business Profile
              </Text>
              <View className="flex items-center flex-row gap-2.5">
                <Text className="font-poppins">
                  Build Your Profile, Build your success
                </Text>
              </View>
            </View>
          </View>
          <ScrollView
            className="h-full"
            contentContainerStyle={{
              paddingBottom: 20,
            }}
            showsVerticalScrollIndicator={false}
          >
            <View className="bg-white h-full w-full flex justify-center items-center">
              <View className="w-full flex justify-center items-center flex-col gap-5 my-5">
                <View className="w-[80%] custom-380:w-[90%]">
                  <Text className="mb-1">Company Name</Text>
                  <TextInput
                    className="w-full h-[3rem] px-5 bg-white text-black rounded-lg border border-gray-300"
                    value={formData.company_details.company_name}
                    onChangeText={(text) =>
                      handleInputChange("company_details.company_name", text)
                    }
                  />
                </View>

                <View className="flex w-[80%] custom-380:w-[90%] flex-row justify-between">
                  <View className="w-[48%]">
                    <Text className="mb-1">Company Number</Text>
                    <TextInput
                      className="w-full h-[3rem] px-5 bg-white text-black rounded-lg border border-gray-300"
                      value={formData.company_details.company_number}
                      onChangeText={(text) =>
                        handleInputChange(
                          "company_details.company_number",
                          text
                        )
                      }
                    />
                  </View>
                  <View className="w-[48%]">
                    <Text className="mb-1">Company Tax Number</Text>
                    <TextInput
                      className="w-full h-[3rem] px-5 bg-white text-black rounded-lg border border-gray-300"
                      value={formData.company_details.company_tax_number}
                      onChangeText={(text) =>
                        handleInputChange(
                          "company_details.company_tax_number",
                          text
                        )
                      }
                    />
                  </View>
                </View>
                <View className="w-[80%] custom-380:w-[90%]">
                  <Text className="mb-1">Business Type</Text>
                  <SelectList
                    boxStyles={{
                      borderColor: "#d1d5db",
                      alignItems: "center",
                      paddingVertical: 0,
                      height: 42,
                      borderRadius: 8,
                    }}
                    dropdownStyles={{ borderColor: "#d1d5db" }}
                    setSelected={(val: any) =>
                      handleInputChange(
                        "company_details.company_type",
                        val.toLowerCase().replace(/ /g, "_")
                      )
                    }
                    data={companyTypes}
                    save="value"
                  />
                </View>
                <View className="w-[80%] custom-380:w-[90%]">
                  <Text className="mb-1">Category</Text>
                  <SelectList
                    boxStyles={{
                      borderColor: "#d1d5db",
                      alignItems: "center",
                      paddingVertical: 0,
                      height: 42,
                      borderRadius: 8,
                    }}
                    dropdownStyles={{ borderColor: "#d1d5db" }}
                    setSelected={(val: any) =>
                      handleInputChange(
                        "company_details.company_category",
                        val.toLowerCase().replace(/ /g, "_")
                      )
                    }
                    data={industryTypes}
                    save="value"
                  />
                </View>
                <View className="w-[80%] custom-380:w-[90%]">
                  <Text className="mb-1">Sub Category</Text>
                  <SelectList
                    boxStyles={{
                      borderColor: "#d1d5db",
                      alignItems: "center",
                      paddingVertical: 0,
                      height: 42,
                      borderRadius: 8,
                    }}
                    dropdownStyles={{ borderColor: "#d1d5db" }}
                    setSelected={(val: any) =>
                      handleInputChange(
                        "company_details.company_subcategory",
                        val.toLowerCase().replace(/ /g, "_")
                      )
                    }
                    data={
                      formData.company_details.company_category
                        ? allSubCategories[
                            formData.company_details.company_category
                              .split("_")
                              .map(
                                (word) =>
                                  word.charAt(0).toUpperCase() + word.slice(1)
                              )
                              .join(" ") as CategoryKey
                          ] || []
                        : []
                    }
                    save="value"
                  />
                </View>

                {/* City, State, Country, and Zip Code */}
                <View className="flex w-[80%] custom-380:w-[90%] mb-5 flex-row justify-between">
                  <View className="w-[48%]">
                    <Text className="mb-1 font-poppins">Zip Code</Text>
                    <TextInput
                      className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                      placeholderTextColor={"#8391A1"}
                      value={formData.company_details.postcode}
                      onChangeText={(text) =>
                        handleInputChange("company_details.postcode", text)
                      }
                    />
                  </View>
                  <View className="w-[48%]">
                    <Text className="mb-1 font-poppins">City</Text>
                    <TextInput
                      className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                      value={formData.company_details.city}
                      onChangeText={(text) =>
                        handleInputChange("company_details.city", text)
                      }
                    />
                  </View>
                </View>

                <View className="flex mb-5 w-[80%] custom-380:w-[90%] flex-row justify-between">
                  <View className="w-[48%]">
                    <Text className="mb-1 font-poppins">State</Text>
                    <TextInput
                      className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                      value={formData.company_details.province}
                      onChangeText={(text) =>
                        handleInputChange("company_details.province", text)
                      }
                    />
                  </View>
                  <View className="w-[48%]">
                    <Text className="mb-1 font-poppins">Country</Text>
                    <TextInput
                      className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                      value={formData.company_details.country}
                      onChangeText={(text) =>
                        handleInputChange("company_details.country", text)
                      }
                    />
                  </View>
                </View>
                <View className="w-[80%] custom-380:w-[90%] flex justify-start">
                  <View className="flex flex-row items-center">
                    <CheckBox
                      checked={formData.agreed_to_terms}
                      onPress={handleCheckChange}
                      containerStyle={{ margin: 0, padding: 0, marginLeft: 0 }}
                      iconType="material-community"
                      checkedIcon="checkbox-outline"
                      uncheckedIcon={"checkbox-blank-outline"}
                    />
                    <Text className="font-poppins text-sm">
                      I have read and agreed to the
                      <Text className="text-primary">Terms & Conditions</Text>
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </ScrollView>
          <TouchableOpacity
            onPress={openModal}
            className="w-[80%] custom-380:w-[90%] bg-primary rounded-lg py-2.5 mt-8 mx-auto"
          >
            <Text className="text-white font-poppins text-lg text-center font-semibold">
              Next
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
      <AlertAwesome alertState={alertState} setAlertState={setAlertState} />

      {isModalVisible && (
        <Modal transparent visible={isModalVisible} onRequestClose={closeModal}>
          <View className="flex-1 justify-center items-center bg-black/50">
            <Animated.View
              style={{
                transform: [
                  {
                    translateY: modalSlideAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [600, 0],
                    }),
                  },
                ],
              }}
              className="bg-white w-[90%] h-1/2 p-6 rounded-2xl shadow-lg items-center"
            >
              <Text className="text-2xl font-bold mb-5">
                Choose a Subscription Plan
              </Text>

              <TouchableOpacity
                onPress={() => selectPlan("free")}
                className={`${
                  selectedPlan === "free" ? "border-4 border-green-700" : ""
                } bg-green-500 py-4 my-2 rounded-2xl w-4/5 items-center`}
              >
                <Text className="text-white text-lg">Free Trial (3 Days)</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => selectPlan("paid")}
                className={`${
                  selectedPlan === "paid" ? "border-4 border-blue-700" : ""
                } bg-blue-500 py-4 my-2 rounded-2xl w-4/5 items-center`}
              >
                <Text className="text-white text-lg">
                  Paid Subscription - ₹249/Month
                </Text>
              </TouchableOpacity>

              <View className="mt-8 p-4 w-4/5 items-center bg-gray-200 rounded-2xl">
                <Text className="text-lg font-bold">Benefits:</Text>
                <Text>Generate unlimited clients</Text>
                <Text>Manage unlimited items</Text>
                <Text>Create and edit invoices</Text>
                <Text>View and edit data anytime</Text>
              </View>

              <TouchableOpacity
                onPress={handleRegister}
                className="w-[80%] bg-primary rounded-lg py-2.5 mt-8 mx-auto"
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text className="text-white text-lg text-center font-semibold">
                    Confirm
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={closeModal}
                className="absolute top-3 right-3"
              >
                <Ionicons name="close" size={24} color="black" />
              </TouchableOpacity>
            </Animated.View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
};

export default businessProfile;
