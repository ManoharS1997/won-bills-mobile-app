import React, { useCallback, useEffect, useState } from "react";
import { View, Text, Modal, TouchableOpacity, FlatList } from "react-native";
import Fontisto from "react-native-vector-icons/Fontisto";
import NotificationService from "@/constant/NotificationService";
import { AlertsGot, AlertUpdate } from "@/services/dashboardServices";
import { useAuth } from "@/context/AuthContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AlertAwesome from "./AlertAwesome";

const AlertsModal = () => {
  const { auth } = useAuth();
  const [modalVisible, setModalVisible] = useState(false);
  const [alertState, setAlertState] = useState({
    show: false,
    title: "",
    message: "",
    type: "success",
  });

  const [alerts, setAlerts] = useState([]);

  const getAllAlerts = useCallback(async () => {
    const res = await AlertsGot(auth.userId, auth.token);
    if (res.data.success) {
      const formattedData = res.data.data.map((alert) => ({
        id: alert.alert_id,
        message: alert.alert_text,
        read: alert.read === "true" ? "true" : "false",
      }));
      setAlerts(formattedData);
    }
  }, [auth.userId, auth.token]);

  useEffect(() => {
    getAllAlerts();
  }, [getAllAlerts]);

  useEffect(() => {
    const setupNotifications = async () => {
      await NotificationService.requestPermissions();
      NotificationService.listenForNotifications();
    };
    setupNotifications();
  }, []);

  useEffect(() => {
    const checkNewAlerts = async () => {
      const hasUnreadAlerts = alerts.some((alert) => alert.read === "false");
      const alreadyNotified = await AsyncStorage.getItem("alerts");
      if (hasUnreadAlerts && !alreadyNotified) {
        NotificationService.sendLocalNotification(
          "🚨 New Alert",
          "You have unread notifications."
        );

        await AsyncStorage.setItem("alerts", "true");
      }
    };

    checkNewAlerts();
  }, [alerts]);

  const hasUnreadAlerts = alerts.some((alert) => alert.read === "false");

  const markAsRead = useCallback(
    async (id) => {
      try {
        const res = await AlertUpdate(
          auth.userId,
          { alert_id: id, read: "true" },
          auth.token
        );
        if (res.data.success) {
          getAllAlerts();
        }
      } catch (err) {
        setAlertState({
          show: true,
          title: "Error",
          message: err.response?.data?.message || "Something went wrong.",
          type: "error",
        });
      }
    },
    [auth.userId, auth.token, getAllAlerts]
  );

  return (
    <View className="relative items-center">
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        className="p-2 relative"
      >
        <Fontisto name="bell" size={20} color="gray" />
        {hasUnreadAlerts && (
          <View className="w-2.5 h-2.5 bg-red-500 rounded-full absolute top-1 right-1" />
        )}
      </TouchableOpacity>

      <Modal animationType="slide" transparent={true} visible={modalVisible}>
        <View className="flex-1 bg-black/50 justify-center items-center">
          <View className="w-4/5 custom-1024:w-3/5 max-h-[60vh] bg-white p-5 rounded-lg shadow-lg">
            <Text className="text-xl font-bold text-center mb-4">Alerts</Text>
            {alerts.length > 0 ? (
              <FlatList
                data={alerts}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={{ paddingBottom: 10 }}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    className={`p-4 my-1 rounded-md ${
                      item.read === "false" ? "bg-[#d4e3fc]" : "bg-gray-200"
                    }`}
                    onPress={() => markAsRead(item.id)}
                  >
                    <Text className="text-base">{item.message}</Text>
                  </TouchableOpacity>
                )}
              />
            ) : (
              <Text className="text-center py-5 text-3xl font-semibold">
                No Alerts available
              </Text>
            )}
            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              className="bg-red-500 p-3 rounded-md mt-3 items-center"
            >
              <Text className="text-white text-lg">Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <AlertAwesome alertState={alertState} setAlertState={setAlertState} />
    </View>
  );
};

export default AlertsModal;
