/**
 * Author: NowIT Services - WON Apps
 * Date: 2025-03-11
 * Purpose: Handles login of new user and authentication.
 */

import Login from "@/components/Login";
import { checkTokenValidity } from "@/constant/checkTokenValidity";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { View, ActivityIndicator, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as LocalAuthentication from "expo-local-authentication";

export default function Index() {
  const { auth, setAuth } = useAuth();
  const router = useRouter();
  const [checkingToken, setCheckingToken] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isSignedOut, setIsSignedOut] = useState(false);
  useEffect(() => {
    let isMounted = true;

    const validateToken = async () => {
      const isValid = await checkTokenValidity();
      if (isValid) {
        const [
          token,
          name,
          email,
          userId,
          profile,
          isSubscribed,
          trialExpiry,
          freeTrial,
          phone,
        ] = await Promise.all([
          AsyncStorage.getItem("accessToken"),
          AsyncStorage.getItem("name"),
          AsyncStorage.getItem("email"),
          AsyncStorage.getItem("userId"),
          AsyncStorage.getItem("profile"),
          AsyncStorage.getItem("isSubscribed"),
          AsyncStorage.getItem("trialExpiry"),
          AsyncStorage.getItem("freeTrial"),
          AsyncStorage.getItem("phone"),
        ]);
        if (isMounted) {
          setAuth((prevAuth) => ({
            ...prevAuth,
            token,
            name,
            email,
            userId,
            profile,
            isSubscribed,
            trialExpiry,
            freeTrial,
            phone,
          }));
          authenticateUser();
        }
      } else if (isMounted) {
        setCheckingToken(false);
      }
    };

    validateToken();

    return () => {
      isMounted = false;
    };
  }, []);

  const authenticateUser = async () => {
    await LocalAuthentication.hasHardwareAsync();
    await LocalAuthentication.isEnrolledAsync();

    const supportedAuthTypes =
      await LocalAuthentication.supportedAuthenticationTypesAsync();
    const hasFaceID = supportedAuthTypes.includes(
      LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION
    );
    const hasFingerprint = supportedAuthTypes.includes(
      LocalAuthentication.AuthenticationType.FINGERPRINT
    );

    let result;
    if (hasFaceID) {
      result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Use Face ID to unlock",
        fallbackLabel: "Use Fingerprint or PIN",
        disableDeviceFallback: false,
      });
    }
    if (!result?.success && hasFingerprint) {
      result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Use Fingerprint to unlock",
        fallbackLabel: "Use PIN",
        disableDeviceFallback: false,
      });
    }
    if (!result?.success) {
      result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Enter PIN to unlock",
        disableDeviceFallback: false,
      });
    }

    if (result.success) {
      setIsAuthenticated(true);
      await AsyncStorage.removeItem("alerts");
      router.push("/home/dashboard");
    } else {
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
      setIsSignedOut(true);
    }
  };

  useEffect(() => {
    if (isSignedOut && auth.token === null) {
      router.replace("/"); // `replace` prevents going back to this screen
    }
  }, [isSignedOut, auth]);

  if (checkingToken) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  if (!isAuthenticated && checkingToken) {
    authenticateUser();
    return null;
  }

  return <Login />;
}
