import { View, Text, Switch, StyleSheet } from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { ActiveNotifications, ActiveAlerts } from "@/services/settingsServices";
import AlertAwesome from "../common/AlertAwesome";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface LoaderProps {
  setModalSpinnerVisible: (visible: boolean) => void;
}

const AlertsAndNotify: React.FC<LoaderProps> = ({ setModalSpinnerVisible }) => {
  const { auth } = useAuth();
  const [alertsEnabled, setAlertsEnabled] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [alertState, setAlertState] = useState({
    show: false,
    title: "",
    message: "",
    type: "success",
  });

  useEffect(() => {
    const check = async () => {
      try {
        const alert = await AsyncStorage.getItem("alertEnabled");
        const notify = await AsyncStorage.getItem("notifyEnabled");
        setAlertsEnabled(alert === "true");
        setNotificationsEnabled(notify === "true");
      } catch (error:any) {
        setAlertState({
          show: true,
          title: "Error",
          message: error.response?.data?.message || "Something went wrong.",
          type: "error",
        });
      }
    };
    check();
  }, []);

  const handleAlert = useCallback(
    async (newState: boolean) => {
      setModalSpinnerVisible(true);
      try {
        const response = await ActiveAlerts(
          { userId: auth.userId, alerts: newState ? "true" : "false" },
          auth.token || ""
        );
        setAlertsEnabled(newState);
        await AsyncStorage.setItem("alertEnabled", newState ? "true" : "false");
        setAlertState({
          show: true,
          title: "Success",
          message: response.data.message,
          type: "success",
        });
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
    },
    [auth.userId, auth.token, setModalSpinnerVisible]
  );

  const handleNotify = useCallback(
    async (newState: boolean) => {
      setModalSpinnerVisible(true);
      try {
        const response = await ActiveNotifications(
          { userId: auth.userId, notify: newState ? "true" : "false" },
          auth.token || ""
        );
        setNotificationsEnabled(newState);
        await AsyncStorage.setItem("notifyEnabled", newState ? "true" : "false");
        setAlertState({
          show: true,
          title: "Success",
          message: response.data.message,
          type: "success",
        });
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
    },
    [auth.userId, auth.token, setModalSpinnerVisible]
  );

  return (
    <>
      <View style={styles.switchContainer}>
        <Text>Enable Notifications</Text>
        <Switch
          trackColor={{ false: "#D3D3D3", true: "#1D61E7" }}
          value={notificationsEnabled}
          onValueChange={handleNotify}
        />
      </View>
      <View style={styles.switchContainer}>
        <Text>Enable Alerts</Text>
        <Switch
          trackColor={{ false: "#D3D3D3", true: "#1D61E7" }}
          value={alertsEnabled}
          onValueChange={handleAlert}
        />
      </View>
      <AlertAwesome alertState={alertState} setAlertState={setAlertState} />
    </>
  );
};

export default AlertsAndNotify;

const styles = StyleSheet.create({
  switchContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
    marginBottom: 10,
    borderRadius: 5,
    backgroundColor: "white",
  },
});
