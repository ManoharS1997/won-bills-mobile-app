import Navbar from "@/components/common/Navbar";
import SideBar from "@/components/common/Sidebar";
import { useAuth } from "@/context/AuthContext";
import { CheckSubscriptionStatus } from "@/services/authServices";
import React, { ReactNode, useEffect, useState } from "react";
import { Alert, SafeAreaView, StatusBar, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { auth, setAuth } = useAuth();
  const [openSidebar, setOpenSidebar] = useState(false);

  const trialStatusCheck = async () => {
    try {
      const res = await CheckSubscriptionStatus(
        auth.userId || "",
        auth.token || ""
      );

      if (!res.data.success && res.data.message === "Free trial expired") {
        setAuth((prevAuth) => ({
          ...prevAuth,
          freeTrial: "false",
          trialExpiry: res.data.expiry,
        }));
        await Promise.all([
          AsyncStorage.setItem("trialExpiry", res.data.expiry || ""),
          AsyncStorage.setItem("freeTrial", "false"),
        ]);
      } else if (
        !res.data.success &&
        res.data.message === "Subscription expired"
      ) {
        setAuth((prevAuth) => ({
          ...prevAuth,
          isSubscribed: "false",
          trialExpiry: res.data.expiry,
        }));
        await Promise.all([
          AsyncStorage.setItem("trialExpiry", res.data.expiry || ""),
          AsyncStorage.setItem("isSubscribed", "false"),
        ]);
      } else {
        setAuth((prevAuth) => ({
          ...prevAuth,
          trialExpiry: res.data.expiry,
        }));
        await AsyncStorage.setItem("trialExpiry", res.data.expiry || "");
      }
    } catch (err:any) {
      Alert.alert(err.response?.data?.message || "Something wrong.");
    }
  };

  useEffect(() => {
    trialStatusCheck();
  }, []);

  return (
    <View className="bg-white">
      <SafeAreaView className="relative flex flex-col h-full w-full">
        <StatusBar barStyle="dark-content" backgroundColor="transparent" />

        {openSidebar && <SideBar />}

        <Navbar openSidebar={openSidebar} setOpenSidebar={setOpenSidebar} />
        <View className="px-5">{children}</View>
      </SafeAreaView>
    </View>
  );
};

export default Layout;
