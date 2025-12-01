/**
 * Author: NowIT Services - WON Apps
 * Date: 2025-03-11
 * Purpose: Handles login of user.
 */

import images from "@/constant/Images";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ImageBackground,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { CheckBox } from "@rneui/themed";
import { useAuth } from "@/context/AuthContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LoginUser } from "@/services/authServices";
import { LinearGradient } from "expo-linear-gradient";

const LoginOne = () => {
  const { setAuth } = useAuth();
  const router = useRouter();
  let [email, setEmail] = useState("");
  let [password, setPassword] = useState("");
  let [isEmail, setIsEmail] = useState(false);
  let [isPassword, setIsPassword] = useState(false);
  let [passwordVisible, setPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isPassword || isEmail) {
      const timeoutId = setTimeout(() => {
        // Reset both flags to false after 2 seconds
        setIsPassword(false);
        setIsEmail(false);
      }, 4000); // 4 seconds delay

      // Cleanup the timeout if the component unmounts or conditions change
      return () => clearTimeout(timeoutId);
    }
  }, [isPassword, isEmail]);

  const storeToken = async (token: any, expiresIn: any) => {
    const expiryTime = new Date().getTime() + expiresIn * 1000;
    try {
      await AsyncStorage.setItem("accessToken", token);
      await AsyncStorage.setItem("tokenExpiry", expiryTime.toString());
    } catch (error) {
      Alert.alert("Error storing token");
    }
  };

  // Login logic (replace with real API call)
  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert(
        "Validation Error",
        "Both Executive ID and Password are required."
      );
      return;
    }

    setIsLoading(true);
    try {
      const response = await LoginUser({ email, password });
      const data = response.data;
      if (data.success) {
        setAuth({
          token: data.accessToken,
          name: data.data.userName,
          email: data.data.email,
          isSubscribed: data.data.isSubscribed,
          trialExpiry: data.data.trial_expiry,
          freeTrial: data.data.free_trial,
          userId: JSON.parse(data.data.userId),
          phone: data.data.phone,
          profile: data.data.profile?.image
            ? data.data.profile?.image
            : `https://eu.ui-avatars.com/api/?name=${data.data.userName}&size=250`,
        });

        if (checked) {
          await Promise.all([
            AsyncStorage.setItem("name", data.data.userName),
            AsyncStorage.setItem("email", data.data.email),
            AsyncStorage.setItem("userId", JSON.stringify(data.data.userId)),
            AsyncStorage.setItem("isSubscribed", data.data.isSubscribed),
            AsyncStorage.setItem("trialExpiry", data.data.trial_expiry || ""),
            AsyncStorage.setItem("freeTrial", data.data.free_trial || ""),
            AsyncStorage.setItem("phone", data.data.phone || ""),
            AsyncStorage.setItem(
              "profile",
              data.data.profile?.image
                ? data.data.profile?.image
                : `https://eu.ui-avatars.com/api/?name=${data.data.userName}&size=250`
            ),
            storeToken(data.accessToken, 24 * 60 * 60), // Store token
          ]);
        } else {
          await Promise.all([
            AsyncStorage.setItem("accessToken", data.accessToken),
          ]);
        }

        router.push("/home/dashboard");
      } else {
        data.message === "Invalid Password"
          ? setIsPassword(true)
          : setIsEmail(true);
      }
    } catch (error: any) {
      Alert.alert("Login Failed.", error.response.data.message);
    } finally {
      setIsLoading(false);
    }
  };

  const [checked, setChecked] = React.useState(false);

  const handleChange = () => setChecked(!checked);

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
        <View className=" bg-white w-[85%] custom-380:w-[90%] custom-1024:w-[60%] rounded-2xl p-10 custom-380:p-5 flex justify-center items-center">
          <View className="flex justify-center items-center gap-5 custom-380:gap-2.5">
            <Image
              className="h-[5.6rem] w-20 rounded-lg"
              source={images.rmIcon}
            />
            <Text className="text-[2.5rem] font-poppins font-semibold">
              Login
            </Text>
            <View className="flex items-center flex-row gap-2.5">
              <Text className="font-poppins">Don't have an account?</Text>
              <TouchableOpacity onPress={() => router.push("/auth/register")}>
                <Text className="text-primary font-poppins">SignUp</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View className="w-full z-50 my-[3rem] custom-380:my-[1.5rem] flex justify-center items-center flex-col gap-5">
            {/* User ID Field */}
            <View className="w-full">
              <Text className="mb-1 font-poppins">Email</Text>
              <TextInput
                className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
                onChangeText={(typedId) => setEmail(typedId)}
                value={email}
              />
              {isEmail && (
                <Text className="text-red-600 font-poppins text-sm mt-1">
                  <Text>* </Text>Please enter a valid Email
                </Text>
              )}
            </View>

            {/* Password Field */}
            <View className="w-full">
              <Text className="mb-1 font-poppins">Password</Text>
              <View className="flex-row items-center relative">
                <TextInput
                  className="w-full h-[3rem] font-poppins px-5 bg-white text-black rounded-lg border border-gray-300"
                  secureTextEntry={!passwordVisible}
                  onChangeText={(typedPassword) => setPassword(typedPassword)}
                  value={password}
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
                  <Text>* </Text>Enter correct password
                </Text>
              )}
            </View>
            <View className="flex flex-row items-center justify-between w-full">
              <View className="flex flex-row items-center">
                <CheckBox
                  checked={checked}
                  onPress={handleChange}
                  containerStyle={{ margin: 0, padding: 0, marginLeft: 0 }}
                  iconType="material-community"
                  checkedIcon="checkbox-outline"
                  uncheckedIcon={"checkbox-blank-outline"}
                />
                <Text className="font-poppins">Remember me</Text>
              </View>
              <TouchableOpacity onPress={() => router.push("/auth/forgot")}>
                <Text className="text-primary font-poppins">
                  Forgot Password?
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Login Button */}
          <TouchableOpacity
            onPress={handleLogin}
            className="w-full bg-primary rounded-lg py-2.5 mt-8 custom-380:mt-2.5"
          >
            {isLoading ? (
              <ActivityIndicator size="small" className="text-[#fff]" />
            ) : (
              <Text className="text-[#fff] font-poppins text-lg text-center font-semibold">
                Login
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </ImageBackground>
  );
};

export default LoginOne;
