import { View, Text, TextInput, TouchableOpacity } from "react-native";
import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { SendInviteApi } from "@/services/authServices";
import AlertAwesome from "../common/AlertAwesome";

interface LoaderProps {
  setModalSpinnerVisible: (visible: boolean) => void;
}

const InviteEmail: React.FC<LoaderProps> = ({ setModalSpinnerVisible }) => {
  const { auth } = useAuth();
  const [alertState, setAlertState] = useState({
    show: false,
    title: "",
    message: "",
    type: "success",
  });
  const [formData, setFormData] = useState({
    email: "",
  });

  const handleInputChange = (name: string, text: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: text,
    }));
  };

  const handleSendEmailInvite = async () => {
    if (formData.email.trim() === "") {
      return setAlertState({
        show: true,
        title: "Error",
        message: "Please fill in the email field.",
        type: "error",
      });
    }

    setModalSpinnerVisible(true);
    try {
      const response = await SendInviteApi(auth.userId || "", formData, auth.token || "");
      setAlertState({
        show: true,
        title: "Success",
        message: response.data.message,
        type: "success",
      });
      setFormData({
        email: "",
      })
    } catch (error: any) {
      setAlertState({
        show: true,
        title: "Error",
        message: error.response?.data?.message || "Something went wrong.",
        type: "error",
      });
    } finally {
        setModalSpinnerVisible(false);
    }
  };

  return (
    <>
      <View className="w-full mb-5">
        <Text className="mb-1 font-poppins">Email</Text>
        <TextInput
          className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
          value={formData.email}
          onChangeText={(text) => handleInputChange("email", text)}
        />
      </View>

      <View className="flex flex-row justify-between mt-5">
        <TouchableOpacity
          onPress={handleSendEmailInvite}
          className="bg-primary rounded-lg px-6 py-2"
        >
          <Text className="text-white font-poppins font-semibold">Invite</Text>
        </TouchableOpacity>
      </View>
      <AlertAwesome alertState={alertState} setAlertState={setAlertState}/>
    </>
  );
};

export default InviteEmail;
