/**
 * Author: NowIT Services - WON Apps
 * Date: 2025-03-11
 * Purpose: Handles forgot password, helps to reset the password.
 */

import images from "@/constant/Images";
import { useRouter } from "expo-router";
import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  Modal,
  ImageBackground,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Icon from "react-native-vector-icons/MaterialIcons";
import {
  ForgotPassword,
  SendForgotOtp,
  VerifyOtp,
} from "@/services/authServices";
import { LinearGradient } from "expo-linear-gradient";

const forgot = () => {
  const router = useRouter();
  const otpLength = 6;
  const inputs = useRef<Array<TextInput | null>>([]);

  const [otp, setOtp] = useState<string[]>(new Array(otpLength).fill(""));
  let [password, setPassword] = useState("");
  let [isExecutiveId, setIsExecutiveId] = useState(false);
  let [isPassword, setIsPassword] = useState(false);
  let [passwordVisible, setPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isOtpError, setOtpError] = useState(false);
  const [isOtpLoading, setOtpLoading] = useState(false);
  const [isOtpVerified, setOtpVerified] = useState(false);
  const [isModalSpinnerVisible, setModalSpinnerVisible] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);
  const modalSlideAnim = useRef(new Animated.Value(0)).current;
  const [passwordConfirmVisible, setPasswordConfirmVisible] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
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
      setOtp(["", "", "", "", "", ""]);
      setOtpError(false);
    });
  };

  useEffect(() => {
    if (isPassword || isExecutiveId) {
      const timeoutId = setTimeout(() => {
        // Reset both flags to false after 2 seconds
        setIsPassword(false);
        setIsExecutiveId(false);
      }, 4000); // 4 seconds delay

      // Cleanup the timeout if the component unmounts or conditions change
      return () => clearTimeout(timeoutId);
    }
  }, [isPassword, isExecutiveId]);

  // Login logic (replace with real API call)
  const handleLogin = async () => {
    if (!isOtpVerified) {
      Alert.alert("Please verify your Email 😕");
    } else {
      setIsLoading(true);

      await ForgotPassword({ formData })
        .then(() => {
          router.push("/");
        })
        .catch((err) => {
          Alert.alert(err.response.data.message);
          setOtpVerified(false);
          setFormData({
            ...formData,
            email: "",
          });
        })
        .finally(() => setIsLoading(false));
    }
  };

  const handleInputChange = (name: any, text: any) => {
    setFormData({
      ...formData,
      [name]: text, // Dynamically update the state based on field name
    });
  };

  const handleOtpChange = (value: string, index: number) => {
    if (!/^\d?$/.test(value)) return; // Ensure only a single digit is entered

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Move to next input if a digit is entered
    if (value && index < otpLength - 1) {
      inputs.current[index + 1]?.focus(); // No more TypeScript error
    }
  };

  const handleOtp = async () => {
    try {
      if (formData.email.length > 5) {
        setModalSpinnerVisible(true);
        const response = await SendForgotOtp({ email: formData.email });
        const data = response.data;
        if (data.message === "OTP sent successfully!") {
          openModal();
        }
      } else if (formData.email.length === 0) {
        Alert.alert("Please Enter Email");
      } else {
        Alert.alert("Email length should be above 5 characters");
      }
    } catch (err: any) {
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

        <View className="w-[85%] custom-380:w-[90%] custom-1024:w-[60%] rounded-2xl p-10 custom-380:p-5 bg-white flex justify-center items-center relative">
          <TouchableOpacity
            onPress={() => router.push("/")}
            className="absolute top-[5%] left-[5%]"
          >
            <Icon name="keyboard-backspace" size={40} color="#1D61E7" />
          </TouchableOpacity>
          <View className="flex justify-center items-center gap-5">
            <Image
              className="h-[5.6rem] w-20 rounded-lg"
              source={images.rmIcon}
            />
            <Text className="text-[2.5rem] font-poppins font-semibold">
              Reset Password
            </Text>
          </View>
          <View className="w-full z-50 my-[3rem] custom-380:my-[1.5rem] flex justify-center items-center flex-col gap-5">
            {/* User ID Field */}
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

            {/* Password Field */}
            <View className="w-full">
              <Text className="mb-1 font-poppins">Password</Text>
              <View className="flex-row items-center relative">
                <TextInput
                  className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                  value={formData.password}
                  secureTextEntry={!passwordVisible}
                  onChangeText={(text) => handleInputChange("password", text)}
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
                  className="w-full h-[3rem] font-poppins px-5 bg-white text-black rounded-lg border border-gray-300"
                  secureTextEntry={!passwordConfirmVisible}
                  onChangeText={(typedPassword) => setPassword(typedPassword)}
                  value={password}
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
              {password != formData.password && !(password.length < 5) && (
                <Text className="text-red-600 font-poppins text-sm mt-1">
                  <Text>* </Text> Password Mismatched!
                </Text>
              )}
            </View>
          </View>

          {/* Login Button */}
          <TouchableOpacity
            disabled={password.length === 0 || password !== formData.password}
            onPress={handleLogin}
            className="w-full bg-primary rounded-lg py-2.5 mt-8 custom-380:mt-5"
          >
            {isLoading ? (
              <ActivityIndicator size="small" className="text-white" />
            ) : (
              <Text className="text-white font-poppins text-lg text-center font-semibold">
                Reset Password
              </Text>
            )}
          </TouchableOpacity>
        </View>
        {isModalVisible && (
          <Modal
            transparent
            visible={isModalVisible}
            onRequestClose={closeModal}
          >
            {/* <TouchableWithoutFeedback onPress={closeModal}> */}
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
                className="bg-white w-[90%] p-6 rounded-2xl shadow-lg items-center"
              >
                <Text className="text-xl font-semibold mb-4">Enter OTP</Text>

                <View className="flex-row gap-2">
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
            {/* </TouchableWithoutFeedback> */}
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

export default forgot;
