/**
 * Author: NowIT Services - WON Apps
 * Date: 2025-03-11
 * Purpose: Handles payment modal.
 */

import { useAuth } from "@/context/AuthContext";
import { CreatePaymentLink, PaymentStatus } from "@/services/authServices";
import React, { useEffect, useState } from "react";
import { View, Text, Modal, TouchableOpacity, Alert } from "react-native";
import AlertAwesome from "./common/AlertAwesome";
import { ActivityIndicator } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as WebBrowser from "expo-web-browser";
import io from "socket.io-client";
import { baseUrl } from "@/constant";

interface PaymentAlertModalProps {
  visible: boolean;
  onClose: () => void;
}

const PaymentAlertModal: React.FC<PaymentAlertModalProps> = ({
  visible,
  onClose,
}) => {
  const socket = io(baseUrl.split("/api")[0]);
  
  const { auth, setAuth } = useAuth();
  const [isSpinnerVisible, setSpinnerVisible] = useState(false);
  const [alertState, setAlertState] = useState({
    show: false,
    title: "",
    message: "",
    type: "success",
  });

  useEffect(() => {
    const handleRazorpaySuccess = async (data: any) => {
      if (data === "paid") {
        await WebBrowser.dismissBrowser();
      }
    };

    socket.on("payment_status", handleRazorpaySuccess);

    return () => {
      socket.off("payment_status", handleRazorpaySuccess);
    };
  }, []);

  const onProceedToPay = async () => {
    setSpinnerVisible(true);
    try {
      const response = await CreatePaymentLink({
        amount: 249,
        email: auth.email,
        contact: auth.phone?.split(" ")[1],
        userId: auth.userId,
      });

      const paymentLink = response.data;

      const browserResult = await WebBrowser.openBrowserAsync(
        paymentLink.short_url
      );

      if (browserResult.type === "cancel") {
        Alert.alert(
          "You closed the payment window. Please try again if you wish to complete the payment."
        );
        setSpinnerVisible(false);
        return;
      }

      const interval = setInterval(async () => {
        try {
          const statusResponse = await PaymentStatus(paymentLink.id);
          const status = statusResponse.data;
          if (status.status === "paid") {
            clearInterval(interval);
            await Promise.all([
              AsyncStorage.setItem(
                "isSubscribed",
                status.is_subscribed.toString()
              ),
              AsyncStorage.setItem("trialExpiry", status.trial_expiry),
              AsyncStorage.setItem("freeTrial", "false"),
            ]);

            setAuth((prevAuth) => ({
              ...prevAuth,
              isSubscribed: status.is_subscribed.toString(),
              trialExpiry: status.trial_expiry,
              freeTrial: "false",
            }));

            setAlertState({
              show: true,
              title: "Success",
              message: "Payment successful 😄",
              type: "success",
            });
            setSpinnerVisible(false);
            onClose();
          }
        } catch (statusError) {
          clearInterval(interval);
          setSpinnerVisible(false);
          onClose();
          setAlertState({
            show: true,
            title: "Error",
            message: "Something went wrong.",
            type: "error",
          });
        }
      }, 2000);
    } catch (error: any) {
      setAlertState({
        show: true,
        title: "Error",
        message: error.response?.data?.message || "Something went wrong.",
        type: "error",
      });
      setSpinnerVisible(false);
      onClose();
    }
  };

  return (
    <>
      <Modal
        transparent={true}
        animationType="fade"
        visible={visible}
        onRequestClose={onClose}
      >
        <View className="flex-1 justify-center items-center bg-black/50">
          <View className="bg-white w-4/5 custom-1024:w-1/2 p-6 rounded-2xl shadow-lg">
            <Text className="text-xl font-semibold text-center mb-4">
              Subscription Required
            </Text>
            <Text className="text-base text-center mb-6">
              Your subscription has expired. Please pay to continue using our
              services.
            </Text>
            <View className="flex flex-row justify-around">
              <TouchableOpacity
                className="bg-gray-300 px-6 py-3 rounded-2xl"
                onPress={onClose}
              >
                <Text className="text-base font-medium">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="bg-blue-600 items-center w-[50%] py-3 rounded-2xl"
                onPress={onProceedToPay}
              >
                {isSpinnerVisible ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text className="text-base font-medium text-white">
                    Proceed to Pay
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <AlertAwesome alertState={alertState} setAlertState={setAlertState} />
    </>
  );
};

export default PaymentAlertModal;
