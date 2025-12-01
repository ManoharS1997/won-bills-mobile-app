import { View, Text, TextInput, TouchableOpacity } from "react-native";
import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { ChangePasswordApi } from "@/services/authServices";
import AlertAwesome from "../common/AlertAwesome";
import { Ionicons } from "@expo/vector-icons";

interface LoaderProps {
  setModalSpinnerVisible: (visible: boolean) => void;
}

const ChangePassword: React.FC<LoaderProps> = ({ setModalSpinnerVisible }) => {
  const { auth } = useAuth();
  const [oldPasswordVisible, setOldPasswordVisible] = useState(false);
  const [newPasswordVisible, setNewPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [alertState, setAlertState] = useState({
    show: false,
    title: "",
    message: "",
    type: "success",
  });
  const [formData, setFormData] = useState({
    email: auth.email,
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleInputChange = (name: string, text: string) => {
    setFormData({
      ...formData,
      [name]: text,
    });
  };

  const handleChangePassword = async () => {
    if (!formData.oldPassword) {
      return setAlertState({
        show: true,
        title: "Error",
        message: "Please enter your old password.",
        type: "error",
      });
    }

    if (!formData.newPassword) {
      return setAlertState({
        show: true,
        title: "Error",
        message: "Please enter a new password.",
        type: "error",
      });
    }

    if (!formData.confirmPassword) {
      return setAlertState({
        show: true,
        title: "Error",
        message: "Please confirm your new password.",
        type: "error",
      });
    }

    if (formData.newPassword !== formData.confirmPassword) {
      return setAlertState({
        show: true,
        title: "Error",
        message: "Mismatch in New Password and Confirm Password.",
        type: "error",
      });
    }

    setModalSpinnerVisible(true);
    try {
      const res = await ChangePasswordApi(formData, auth.token || "");
      setAlertState({
        show: true,
        title: "Success",
        message: res.data.message,
        type: "success",
      });

      // Reset form fields
      setFormData({
        email: auth.email,
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err: any) {
      setAlertState({
        show: true,
        title: "Error",
        message: err.response?.data?.message || "Something went wrong.",
        type: "error",
      });
    } finally {
      setModalSpinnerVisible(false);
    }
  };

  return (
    <>
      <View className="w-full mb-5">
        <Text className="mb-1 font-poppins">Old Password</Text>
        <View className="flex-row items-center relative">
          <TextInput
            className="w-full h-[3rem] pl-5 pr-[6rem] font-poppins bg-white text-black rounded-lg border border-gray-300"
            value={`${formData.oldPassword}`}
            secureTextEntry={!oldPasswordVisible}
            onChangeText={(text) => handleInputChange("oldPassword", text)}
          />
          <TouchableOpacity
            onPress={() => setOldPasswordVisible(!oldPasswordVisible)}
            className="absolute right-5 top-1/2 -translate-y-1/2"
          >
            <Ionicons
              name={oldPasswordVisible ? "eye" : "eye-off"}
              size={20}
              color="gray"
            />
          </TouchableOpacity>
        </View>
      </View>
      <View className="flex mb-5 flex-row justify-between">
        <View className="w-[48%]">
          <Text className="mb-1 font-poppins">New Password</Text>
          <View className="flex-row items-center relative">
            <TextInput
              className="w-full h-[3rem] pl-5 pr-[6rem] font-poppins bg-white text-black rounded-lg border border-gray-300"
              value={`${formData.newPassword}`}
              secureTextEntry={!newPasswordVisible}
              onChangeText={(text) => handleInputChange("newPassword", text)}
            />
            <TouchableOpacity
              onPress={() => setNewPasswordVisible(!newPasswordVisible)}
              className="absolute right-5 top-1/2 -translate-y-1/2"
            >
              <Ionicons
                name={newPasswordVisible ? "eye" : "eye-off"}
                size={20}
                color="gray"
              />
            </TouchableOpacity>
          </View>
        </View>
        <View className="w-[48%]">
          <Text className="mb-1 font-poppins">Confirm Password</Text>
          <View className="flex-row items-center relative">
            <TextInput
              className="w-full h-[3rem] pl-5 pr-[6rem] font-poppins bg-white text-black rounded-lg border border-gray-300"
              value={`${formData.confirmPassword}`}
              secureTextEntry={!confirmPasswordVisible}
              onChangeText={(text) =>
                handleInputChange("confirmPassword", text)
              }
            />
            <TouchableOpacity
              onPress={() => setConfirmPasswordVisible(!confirmPasswordVisible)}
              className="absolute right-5 top-1/2 -translate-y-1/2"
            >
              <Ionicons
                name={confirmPasswordVisible ? "eye" : "eye-off"}
                size={20}
                color="gray"
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <View className="flex flex-row justify-between mt-5">
        <TouchableOpacity
          onPress={handleChangePassword}
          className="bg-primary rounded-lg px-6 py-2"
        >
          <Text className="text-white font-poppins font-semibold">Save</Text>
        </TouchableOpacity>
      </View>
      <AlertAwesome alertState={alertState} setAlertState={setAlertState} />
    </>
  );
};

export default ChangePassword;
