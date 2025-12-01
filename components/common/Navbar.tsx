import { View, Text, Image, TouchableOpacity } from "react-native";
import React, { useEffect, useState } from "react";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useAuth } from "@/context/AuthContext";
import AlertModal from "@/components/common/AlertsModal";

interface SidebarProps {
  setOpenSidebar: React.Dispatch<React.SetStateAction<boolean>>;
  openSidebar: boolean;
}

const Navbar: React.FC<SidebarProps> = ({ openSidebar, setOpenSidebar }) => {
  const { auth, setAuth } = useAuth();
  const [subscriptionStatus, setSubscriptionStatus] = useState("");
  const [statusColor, setStatusColor] = useState("text-blue-500");

  useEffect(() => {
    const today = new Date();
    const trialExpiry = new Date(auth.trialExpiry || "");
    const remainingDays = Math.ceil(
      (trialExpiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (auth.isSubscribed === "true") {
      setSubscriptionStatus("Paid - active");
      setStatusColor("text-green-500");
    } else {
      if (remainingDays > 0) {
        setSubscriptionStatus(`Free Trial - ${remainingDays} days left`);
        setStatusColor("text-blue-500");
      } else {
        setAuth((prevAuth) => ({
          ...prevAuth,
          freeTrial: "false",
        }));
        setSubscriptionStatus("Paid - expired");
        setStatusColor("text-red-500");
      }
    }
  }, [auth.isSubscribed, auth.trialExpiry, setAuth]);

  return (
    <View className="flex flex-row justify-between items-center w-full mt-2.5 px-5">
      <View className="flex flex-row items-center gap-2.5">
        <View className="w-[3rem] h-[3rem] bg-gray-300 rounded-lg flex justify-center items-center">
          <Image
            source={{
              uri:
                auth.profile ||
                `https://eu.ui-avatars.com/api/?name=${auth.name}&size=250&background=8A19D6&color=FFFFFF`,
            }}
            style={{ width: 48, height: 48, borderRadius: 8 }}
          />
        </View>
        <View>
          <Text className="text-3xl font-semibold font-poppins">
            {auth.name?.split(" ")[0]}
          </Text>
          <Text className={`text-xs font-poppins font-medium ${statusColor}`}>
            {subscriptionStatus}
          </Text>
        </View>
      </View>
      <View className="flex flex-row items-center gap-10">
        <AlertModal />
        <TouchableOpacity onPress={() => setOpenSidebar(!openSidebar)}>
          {openSidebar ? (
            <Icon name="close" size={40} color="#1D61E7" />
          ) : (
            <Icon name="menu" size={40} color="#1D61E7" />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Navbar;
