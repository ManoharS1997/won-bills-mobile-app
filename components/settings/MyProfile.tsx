import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
} from "react-native";
import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { UpdateMyProfile, UploadProfilePic } from "@/services/settingsServices";
import AlertAwesome from "../common/AlertAwesome";
import { SelectList } from "react-native-dropdown-select-list";
import { currencyOptionsData } from "@/data/BusinessDropDownFields";
import CountryCodeDropdownPicker from "react-native-dropdown-country-picker";
import moment from "moment-timezone";
import { pickImage } from "@/constant/ImageUpload";
import { MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { CreatePaymentLink, PaymentStatus } from "@/services/authServices";
import * as WebBrowser from "expo-web-browser";
import { io } from "socket.io-client";
import { baseUrl } from "@/constant";

interface LoaderProps {
  setModalSpinnerVisible: (visible: boolean) => void;
  getUserDetails: any;
  userData: any;
}

const MyProfile: React.FC<LoaderProps> = ({
  setModalSpinnerVisible,
  getUserDetails,
  userData,
}) => {
  const socket = io(baseUrl.split("/api")[0]);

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

  const { auth, setAuth } = useAuth();
  const [alertState, setAlertState] = useState({
    show: false,
    title: "",
    message: "",
    type: "success",
  });
  const [selected, setSelected] = useState(
    userData.contact_number.dialCode || "+91"
  );
  const [country, setCountry] = useState(
    userData.contact_number.countryCode || ""
  );
  const [phone, setPhone] = useState(userData.contact_number.number || "");
  const [formData, setFormData] = useState({
    email: userData?.email || "",
    full_name: userData?.full_name || "",
    phone: { number: "", countryCode: "", dialCode: "" },
    timezone: userData?.timezone || "",
    currency_preference: userData?.currency_preference || "",
    national_id: userData?.national_id || "",
  });

  const handleInputChange = (name: string, text: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: text,
    }));
  };

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      phone: {
        ...prev.phone,
        number: phone,
        countryCode: country.code || "IN",
        dialCode: selected,
      },
    }));
  }, [phone, country, selected]);

  const handleMyProfile = useCallback(async () => {
    if (!auth.userId || !auth.token) {
      return setAlertState({
        show: true,
        title: "Error",
        message: "User authentication is missing.",
        type: "error",
      });
    }

    setModalSpinnerVisible(true);

    try {
      const { data } = await UpdateMyProfile(auth.userId, formData, auth.token);
      setAuth((prevAuth) => ({
        ...prevAuth,
        name: formData.full_name,
        phone: formData.phone.number,
      }));

      getUserDetails();
      setAlertState({
        show: true,
        title: "Success",
        message: data.message,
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
  }, [
    auth.userId,
    auth.token,
    formData,
    setAuth,
    setAlertState,
    setModalSpinnerVisible,
  ]);

  const timezones = moment.tz.names();
  const timezoneOptions = timezones.map((tz) => ({
    value: `${tz} (UTC${moment.tz(tz).format("Z")})`,
    label: `${tz} (UTC${moment.tz(tz).format("Z")})`,
  }));

  const handlePickImage = async () => {
    const formData = await pickImage();
    if (formData) {
      setModalSpinnerVisible(true);

      await UploadProfilePic(auth.userId || "", formData, auth.token || "")
        .then((res) => {
          if (res.data.image) {
            setAuth((prevAuth) => ({
              ...prevAuth,
              profile: res.data.image,
            }));
            AsyncStorage.setItem("profile", res.data.image);
          }
          setAlertState({
            show: true,
            title: "Success",
            message: res.data.message,
            type: "success",
          });
        })
        .catch((err) => {
          setAlertState({
            show: true,
            title: "Error",
            message: err.response?.data?.message || "Something went wrong.",
            type: "error",
          });
        })
        .finally(() => setModalSpinnerVisible(false));
    }
  };

  const onProceedToPay = async () => {
    setModalSpinnerVisible(true);
    try {
      const response = await CreatePaymentLink({
        amount: 1,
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
        setModalSpinnerVisible(false);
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

            setModalSpinnerVisible(false);
            setAlertState({
              show: true,
              title: "Success",
              message: "Payment successful 😄",
              type: "success",
            });
          }
        } catch (statusError) {
          clearInterval(interval);
          setModalSpinnerVisible(false);
          setAlertState({
            show: true,
            title: "Error",
            message: "Something went wrong.",
            type: "error",
          });
        }
      }, 2000);
    } catch (error: any) {
      setModalSpinnerVisible(false);
      setAlertState({
        show: true,
        title: "Error",
        message: error.message || "Something went wrong.",
        type: "error",
      });
    }
  };

  return (
    <>
      <View className="items-center">
        {/* Profile Image */}
        <View className="relative w-[90px] h-[90px]">
          <Image
            source={{
              uri: auth.profile
                ? auth.profile
                : `https://eu.ui-avatars.com/api/?name=${auth.name}&size=250&background=8A19D6&color=FFFFFF`,
            }}
            className="w-[90px] h-[90px] rounded-full"
          />
          {/* Upload Button */}
          <TouchableOpacity
            className="absolute right-1 bottom-1 bg-[#007AFF] rounded-2xl p-1"
            onPress={handlePickImage}
          >
            <MaterialIcons name="edit" size={15} color="white" />
          </TouchableOpacity>
        </View>
        <AlertAwesome alertState={alertState} setAlertState={setAlertState} />
      </View>
      <View className="w-full mb-5">
        <Text className="mb-1 font-poppins">Full Name</Text>
        <TextInput
          className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
          value={formData.full_name}
          onChangeText={(text) => handleInputChange("full_name", text)}
        />
      </View>
      <View className="w-full mb-5">
        <Text className="mb-1 font-poppins">Mobile Number</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ width: "100%" }}
        >
          <CountryCodeDropdownPicker
            selected={selected}
            setSelected={setSelected}
            setCountryDetails={setCountry}
            phone={phone}
            setPhone={(value: any) => {
              if (/^[0-9]*$/.test(value)) {
                const trimmedValue = value.slice(0, 10); // Prevents any more than 10 digits
                setPhone(trimmedValue);
              }
            }}
            countryCodeContainerStyles={{
              paddingVertical: 12,
            }}
            phoneStyles={{
              paddingVertical: 12,
              width: "100%",
              backgroundColor: "white",
            }}
            searchStyles={{
              paddingVertical: 10,
              width: "100%",
              backgroundColor: "white",
            }}
            countryCodeTextStyles={{ fontSize: 11 }}
          />
        </ScrollView>
      </View>
      <View className="flex w-full flex-row justify-between mb-5">
        <View className="w-[48%]">
          <Text className="mb-1">Currency Preference</Text>
          <SelectList
            boxStyles={{
              borderColor: "#d1d5db",
              height: 42,
              borderRadius: 8,
              backgroundColor: "white",
              alignItems: "center",
              paddingVertical: 0,
            }}
            dropdownStyles={{ borderColor: "#d1d5db" }}
            setSelected={(val: any) =>
              handleInputChange("currency_preference", val)
            }
            data={currencyOptionsData}
            save="value"
            placeholder={formData.currency_preference || "Select Currency"}
          />
        </View>

        <View className="w-[48%]">
          <Text className="mb-1">National Id</Text>
          <TextInput
            className="w-full h-[3rem] px-5 bg-white text-black rounded-lg border border-gray-300"
            value={formData.national_id}
            onChangeText={(text) => handleInputChange("national_id", text)}
          />
        </View>
      </View>
      <View className="w-full mb-5">
        <Text className="mb-1">Timezone</Text>
        <SelectList
          boxStyles={{
            borderColor: "#d1d5db",
            height: 42,
            borderRadius: 8,
            backgroundColor: "white",
            alignItems: "center",
            paddingVertical: 0,
          }}
          dropdownStyles={{ borderColor: "#d1d5db" }}
          setSelected={(val: any) =>
            handleInputChange("timezone", val.split(" ")[0])
          }
          data={timezoneOptions}
          save="value"
          placeholder={formData.timezone || "Select Timezone"}
        />
      </View>
      <View className="flex flex-row justify-between mt-5">
        <TouchableOpacity
          onPress={handleMyProfile}
          className="bg-primary rounded-lg px-6 py-2"
        >
          <Text className="text-white font-poppins font-semibold">Save</Text>
        </TouchableOpacity>
        {auth.isSubscribed === "false" && (
          <TouchableOpacity
            className="bg-primary rounded-lg px-6 py-2"
            onPress={onProceedToPay}
          >
            <Text className="text-base font-medium text-white">Buy Pro</Text>
          </TouchableOpacity>
        )}
      </View>
      <AlertAwesome alertState={alertState} setAlertState={setAlertState} />
    </>
  );
};

export default MyProfile;
