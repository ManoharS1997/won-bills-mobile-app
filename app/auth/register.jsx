/**
 * Author: NowIT Services - WON Apps
 * Date: 2025-03-11
 * Purpose: Handles register of new user.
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
  ScrollView,
  ImageBackground,
  Modal,
  Animated,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import images from "@/constant/Images";
import CountryCodeDropdownPicker from "react-native-dropdown-country-picker";
import { SendOtp, VerifyOtp } from "@/services/authServices";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";

const register = () => {
  const router = useRouter();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const modalSlideAnim = useRef(new Animated.Value(0)).current;
  const inputs = useRef([]);
  const [isExecutiveId, setIsExecutiveId] = useState(false);
  const [isPassword, setIsPassword] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [passwordConfirmVisible, setPasswordConfirmVisible] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);
  const [isModalSpinnerVisible, setModalSpinnerVisible] = useState(false);
  const [isOtpError, setOtpError] = useState(false);
  const [isOtpLoading, setOtpLoading] = useState(false);
  const [isOtpVerified, setOtpVerified] = useState(false);
  const [selected, setSelected] = useState("+91");
  const [country, setCountry] = useState("");
  const [phone, setPhone] = useState("");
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
    setFormData((prev) => ({
      ...prev,
      phone: {
        ...prev.phone,
        number: phone,
        countryCode: country.code || "IN",
        dialCode: selected,
      },
    }));
  }, [phone, country, selected]);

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
      setOtp(["", "", "", "", "", ""]);
      setOtpError(false);
    });
  };

  const handleNext = async () => {
    if (isOtpVerified) {
      await AsyncStorage.setItem("formData", JSON.stringify(formData));
      router.push("/auth/businessProfile");
    } else {
      Alert.alert("Please verify your Email 😕");
    }
  };

  useEffect(() => {
    if (isPassword || isExecutiveId) {
      const timeoutId = setTimeout(() => {
        setIsPassword(false);
        setIsExecutiveId(false);
      }, 4000); // 4 seconds delay

      return () => clearTimeout(timeoutId);
    }
  }, [isPassword, isExecutiveId]);

  const handleInputChange = (name, text) => {
    setFormData({
      ...formData,
      [name]: text, // Dynamically update the state based on field name
    });
  };

  const handleOtpChange = (value, index) => {
    if (isNaN(value)) return; // Ensure only numbers are entered

    let newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Move to next input
    if (value && index < 5) {
      inputs.current[index + 1].focus();
    }
  };

  const handleOtp = async () => {
    try {
      if (formData.email.length > 5) {
        setModalSpinnerVisible(true);
        const response = await SendOtp({ email: formData.email });
        const data = response.data;
        if (data.message === "OTP sent successfully!") {
          openModal();
        }
      } else if (formData.email.length === 0) {
        Alert.alert("Please Enter Email");
      } else {
        Alert.alert("Email length should be above 5 characters");
      }
    } catch (err) {
      Alert.alert(err.response.data.message);
    } finally {
      setModalSpinnerVisible(false);
    }
  };

  const handleVerifyOtp = async () => {
    setOtpLoading(true);
    await VerifyOtp({ email: formData.email, otp: otp.join("") })
      .then(() => {
        setOtpVerified(true);
        setModalVisible(false);
        setOtp(["", "", "", "", "", ""]);
      })
      .catch((err) => {
        setOtpError(true);
        Alert.alert(err.response.data.message);
      })
      .finally(() => setOtpLoading(false));
  };

  return (
    <ImageBackground
      source={images.background}
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <LinearGradient
        colors={[
          "rgba(29, 97, 231, 0.4)",
          "rgba(29, 97, 231, 0.6)",
          "rgba(29, 97, 231, 0.8)",
        ]}
        style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
      >
        <StatusBar barStyle="dark-content" backgroundColor="transparent" />

        <View className="h-full w-full">
          <ScrollView
            contentContainerStyle={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
            }}
            showsVerticalScrollIndicator={false}
          >
            <View className="bg-white mx-auto rounded-2xl w-[85%] custom-380:w-[90%] custom-1024:w-[60%] p-5 flex justify-center items-center">
              <View className="flex justify-center items-center gap-5 custom-380:gap-2.5">
                <Image
                  className="h-[5.6rem] w-20 rounded-lg"
                  source={images.icon}
                />
                <Text className="text-[2.5rem] font-semibold font-poppins">
                  Sign Up
                </Text>
                <View className="flex items-center flex-row gap-2.5">
                  <Text className="font-poppins">Already have an account?</Text>
                  <TouchableOpacity onPress={() => router.push("/")}>
                    <Text className="text-primary font-poppins">Login</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View className="w-full z-50 my-[3rem] custom-380:my-[1rem] flex justify-center items-center flex-col gap-5 custom-380:gap-2.5">
                {/* Name Fields */}
                <View className="w-full">
                  <Text className="mb-1 font-poppins">Full Name</Text>
                  <TextInput
                    className="w-full h-[3rem] font-poppins px-5 bg-white text-black rounded-lg border border-gray-300"
                    value={formData.full_name}
                    onChangeText={(text) =>
                      handleInputChange("full_name", text)
                    }
                  />
                </View>

                {/* Email Field */}
                <View className="w-full">
                  <Text className="mb-1 font-poppins">Email</Text>
                  <View className="w-full relative">
                    <TextInput
                      className="w-full h-[3rem] pl-5 pr-[6rem] font-poppins bg-white text-black rounded-lg border border-gray-300"
                      value={formData.email}
                      onChangeText={(text) => handleInputChange("email", text)}
                    />
                    <TouchableOpacity
                      disabled={isOtpVerified}
                      onPress={handleOtp}
                      className={`absolute right-2.5 top-[50%] -translate-y-1/2 ${
                        isOtpVerified ? "bg-green-500" : "bg-red-500"
                      } px-4 py-1 rounded-md`}
                    >
                      <Text className="text-white font-semibold">
                        {isOtpVerified ? "Verified" : "Verify"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View className="w-full">
                  <Text className="mb-1 font-poppins">Mobile Number</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ width: "100%" }}
                  >
                    <CountryCodeDropdownPicker
                      selected={selected}
                      setSelected={setSelected}
                      setCountryDetails={setCountry}
                      phone={phone}
                      setPhone={(value) => {
                        if (/^[0-9]*$/.test(value)) {
                          const trimmedValue = value.slice(0, 10); // Prevents any more than 10 digits
                          setPhone(trimmedValue);
                        }
                      }}
                      countryCodeContainerStyles={{
                        paddingVertical: 12,
                      }}
                      phoneStyles={{ paddingVertical: 12, width: "100%" }}
                      searchStyles={{ paddingVertical: 10, width: "100%" }}
                      countryCodeTextStyles={{ fontSize: 11 }}
                    />
                  </ScrollView>
                </View>

                {/* Password Field */}
                <View className="w-full">
                  <Text className="mb-1 font-poppins">Password</Text>
                  <View className="flex-row items-center relative">
                    <TextInput
                      className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                      value={formData.password}
                      secureTextEntry={!passwordVisible}
                      onChangeText={(text) =>
                        handleInputChange("password", text)
                      }
                    />
                    <TouchableOpacity
                      className="absolute right-5"
                      onPress={() => setPasswordVisible(!passwordVisible)}
                    >
                      <Ionicons
                        name={passwordVisible ? "eye" : "eye-off"}
                        size={20}
                        color="gray"
                      />
                    </TouchableOpacity>
                  </View>
                  {isPassword && (
                    <Text className="text-red-600 font-poppins text-sm mt-1">
                      <Text>* </Text>Enter password
                    </Text>
                  )}
                </View>
                <View className="w-full">
                  <Text className="mb-1 font-poppins">Confirm Password</Text>
                  <View className="flex-row items-center relative">
                    <TextInput
                      className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                      secureTextEntry={!passwordConfirmVisible}
                      value={formData.confirm_password}
                      onChangeText={(text) =>
                        handleInputChange("confirm_password", text)
                      }
                    />
                    <TouchableOpacity
                      className="absolute right-5"
                      onPress={() =>
                        setPasswordConfirmVisible(!passwordConfirmVisible)
                      }
                    >
                      <Ionicons
                        name={passwordConfirmVisible ? "eye" : "eye-off"}
                        size={20}
                        color="gray"
                      />
                    </TouchableOpacity>
                  </View>
                  {formData.confirm_password != formData.password &&
                    !(formData.confirm_password.length < 5) &&
                    formData.confirm_password.length != 0 && (
                      <Text className="text-red-600 font-poppins text-sm mt-1">
                        <Text>* </Text>Password mismtach
                      </Text>
                    )}
                </View>
              </View>

              {/* Login Button */}
              <TouchableOpacity
                disabled={
                  formData.confirm_password.length === 0 ||
                  formData.confirm_password != formData.password
                }
                onPress={handleNext}
                // onPress={() => router.push("/auth/businessProfile")}
                className="w-full bg-primary rounded-lg py-2.5 mt-8"
              >
                <Text className="text-white font-poppins text-lg text-center font-semibold">
                  Next
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
        {isModalVisible && (
          <Modal
            transparent
            visible={isModalVisible}
            onRequestClose={closeModal}
          >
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
                className="bg-white w-[90%] custom-1024:w-3/5 p-6 custom-380:p-3 rounded-2xl shadow-lg items-center"
              >
                <Text className="text-xl font-semibold mb-4">Enter OTP</Text>

                <View className="flex-row gap-2 custom-380:gap-0">
                  {otp.map((digit, i) => (
                    <TextInput
                      key={i}
                      ref={(el) => (inputs.current[i] = el)} // Store ref correctly
                      value={digit}
                      onChangeText={(value) => handleOtpChange(value, i)}
                      keyboardType="numeric"
                      maxLength={1}
                      style={{
                        borderWidth: 1,
                        padding: 10,
                        margin: 5,
                        width: 40,
                        textAlign: "center",
                        borderRadius: 10,
                        borderColor: isOtpError ? "red" : "#d1d5db",
                      }}
                    />
                  ))}
                </View>

                <TouchableOpacity
                  onPress={handleVerifyOtp}
                  className="mt-5 bg-primary px-6 py-2 rounded-lg"
                >
                  <Text className="text-white font-semibold">
                    {isOtpLoading ? "Verifying..." : "Verify"}
                  </Text>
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

        {isModalSpinnerVisible && (
          <Modal
            transparent
            visible={isModalSpinnerVisible}
            onRequestClose={() => setModalSpinnerVisible(false)}
          >
            <View className="flex-1 justify-center items-center bg-black/50">
              <Text>
                <ActivityIndicator size="large" color="#1D61E7" />
              </Text>
            </View>
          </Modal>
        )}
      </LinearGradient>
    </ImageBackground>
  );
};

export default register;
