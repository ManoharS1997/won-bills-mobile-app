import {
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Platform,
} from "react-native";
import React, { useState, useEffect } from "react";
import { usePathname, useRouter } from "expo-router";
import { buttons } from "@/data/SidebarOptions";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "@/context/AuthContext";

const SideBar = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { auth, setAuth } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isSignedOut, setIsSignedOut] = useState(false); // New state to track sign-out

  const handleSignOut = async () => {
    setIsLoading(true);
    await AsyncStorage.removeItem("accessToken");
    await AsyncStorage.removeItem("tokenExpiry");
    await AsyncStorage.removeItem("alerts");
    setAuth((prevAuth) => ({
      ...prevAuth,
      token: null,
      name: null,
      email: null,
      userId: null,
      profile: null,
    }));
    setIsSignedOut(true); // Mark as signed out
  };

  // Redirect after state updates
  useEffect(() => {
    if (isSignedOut && auth.token === null) {
      router.replace("/"); // `replace` prevents going back to this screen
    }
  }, [isSignedOut, auth]);

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 justify-center items-center w-full h-full bg-white">
        <ActivityIndicator size="large" className="text-black" />
      </SafeAreaView>
    );
  }

  return (
    <View
      className={`absolute right-0 ${
        Platform.OS === "ios" ? "top-[12%]  custom-1024:top-[8%]" : "top-[7%]"
      } h-[85%] z-50 w-[60%] custom-1024:w-[35%] rounded-l-3xl flex justify-start gap-5 items-center bg-[#F4F4F4] px-8 py-10 transition-all duration-500`}
    >
      {buttons.map((button) => {
        const isActive = pathname.startsWith(button.route);
        return (
          <TouchableOpacity
            key={button.name}
            style={{ paddingLeft: 55 }}
            onPress={() => router.push(button.route)}
            className={`mb-2 relative w-full flex flex-row items-center justify-start gap-5  py-1.5 rounded-lg ${
              isActive ? "bg-blue-500" : "bg-white"
            }`}
          >
            {React.cloneElement(button.icon, {
              className: "absolute left-[0.5rem]",
              color: isActive ? "#FFFFFF" : "#A3AED0",
            })}
            <Text
              className={`font-semibold text-lg font-poppins ${
                isActive ? "text-white" : "text-[#A3AED0]"
              }`}
            >
              {button.name}
            </Text>
          </TouchableOpacity>
        );
      })}

      <TouchableOpacity
        onPress={handleSignOut}
        className="absolute bottom-[1rem] mb-2 w-full flex flex-row justify-center items-center gap-5 bg-primary px-2.5 py-1 rounded-lg"
      >
        <Text className="text-white font-semibold text-lg font-poppins">
          Logout
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default SideBar;
