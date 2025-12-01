import {
  View,
  Text,
  Image,
  Button,
  TextInput,
  TouchableOpacity,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import AlertAwesome from "../common/AlertAwesome";
import { pickImage } from "@/constant/ImageUpload";
import { MaterialIcons } from "@expo/vector-icons";
import {
  UploadSignature,
  UploadCompanyLogo,
} from "@/services/settingsServices";
import Images from "@/constant/Images";
import NotificationService from "@/constant/NotificationService";

interface BusinessDetailsProps {
  userData: user;
  setModalSpinnerVisible: (visible: boolean) => void;
  getUserDetails: () => void;
  signature: string;
  companyLogo: string;
}

type user = {
  company_name: string;
  company_number: string;
  company_tax_number: string;
  company_type: string;
  city: string;
  company_category: string;
  company_subcategory: string;
  country: string;
  postcode: string;
  province: string;
};

const BusinessProfile: React.FC<BusinessDetailsProps> = ({
  userData,
  setModalSpinnerVisible,
  companyLogo,
  signature,
  getUserDetails
}) => {
  const { auth } = useAuth();
  const [alertState, setAlertState] = useState({
    show: false,
    title: "",
    message: "",
    type: "success",
  });

  const handleLogoUpload = async () => {
    const formData = await pickImage();
    if (formData) {
      setModalSpinnerVisible(true);

      await UploadCompanyLogo(auth.userId || "", formData, auth.token || "")
        .then((res) => {
          setAlertState({
            show: true,
            title: "Success",
            message: res.data.message,
            type: "success",
          });
          getUserDetails()
        })
        .catch((err) =>
          setAlertState({
            show: true,
            title: "Error",
            message: err.response?.data?.message || "Something went wrong.",
            type: "error",
          })
        )
        .finally(() => setModalSpinnerVisible(false));
    }
  };
  
  const handleSignatureUpload = async () => {
    const formData = await pickImage();
    if (formData) {
      setModalSpinnerVisible(true);

      await UploadSignature(auth.userId || "", formData, auth.token || "")
        .then((res) => {
          setAlertState({
            show: true,
            title: "Success",
            message: res.data.message,
            type: "success",
          });
          getUserDetails()
        })
        .catch((err) =>
          setAlertState({
            show: true,
            title: "Error",
            message: err.response?.data?.message || "Something went wrong.",
            type: "error",
          })
        )
        .finally(() => setModalSpinnerVisible(false));
    }
  };

  useEffect(() => {
    NotificationService.requestPermissions();
    NotificationService.listenForNotifications();
  }, []);

  return (
    <>
      <View className="w-full mb-5">
        <Text className="mb-1 font-poppins">Company Name</Text>
        <TextInput
          editable={false}
          className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
          value={userData.company_name}
        />
      </View>
      <View className="w-full mb-5">
        <Text className="mb-1 font-poppins">Company Number</Text>
        <TextInput
          editable={false}
          className="w-full h-[3rem] px-5 font-poppins bg-white text-black rounded-lg border border-gray-300"
          value={userData.company_number}
        />
      </View>
      <View className="flex mb-5 w-full flex-row justify-between">
        <View className="w-[48%]">
          <Text className="mb-1">Company Type</Text>
          <TextInput
            editable={false}
            className="w-full h-[3rem] px-5 bg-white text-black rounded-lg border border-gray-300"
            value={userData.company_type}
          />
        </View>
        <View className="w-[48%]">
          <Text className="mb-1">Tax Number</Text>
          <TextInput
            editable={false}
            className="w-full h-[3rem] px-5 bg-white text-black rounded-lg border border-gray-300"
            value={userData.company_tax_number}
          />
        </View>
      </View>
      <View className="flex mb-5 w-full flex-row justify-between">
        <View className="w-[48%]">
          <Text className="mb-1">Category</Text>
          <TextInput
            editable={false}
            className="w-full h-[3rem] px-5 bg-white text-black rounded-lg border border-gray-300"
            value={userData.company_category}
          />
        </View>
        <View className="w-[48%]">
          <Text className="mb-1">Sub-Category</Text>
          <TextInput
            editable={false}
            className="w-full h-[3rem] px-5 bg-white text-black rounded-lg border border-gray-300"
            value={userData.company_subcategory}
          />
        </View>
      </View>
      <View className="flex mb-5 w-full flex-row justify-between">
        <View className="w-[48%]">
          <Text className="mb-1">Postcode</Text>
          <TextInput
            editable={false}
            className="w-full h-[3rem] px-5 bg-white text-black rounded-lg border border-gray-300"
            value={userData.postcode}
          />
        </View>
        <View className="w-[48%]">
          <Text className="mb-1">City</Text>
          <TextInput
            editable={false}
            className="w-full h-[3rem] px-5 bg-white text-black rounded-lg border border-gray-300"
            value={userData.city}
          />
        </View>
      </View>
      <View className="flex mb-5 w-full flex-row justify-between">
        <View className="w-[48%]">
          <Text className="mb-1">Province</Text>
          <TextInput
            editable={false}
            className="w-full h-[3rem] px-5 bg-white text-black rounded-lg border border-gray-300"
            value={userData.province}
          />
        </View>
        <View className="w-[48%]">
          <Text className="mb-1">Country</Text>
          <TextInput
            editable={false}
            className="w-full h-[3rem] px-5 bg-white text-black rounded-lg border border-gray-300"
            value={userData.country}
          />
        </View>
      </View>
      <View className="flex justify-between mb-5 flex-row items-center">
        {/* Profile Image */}
        <View className="flex items-center">
          <Text className="mb-1 font-poppins">Company Logo</Text>
          <View className="relative w-[90px] h-[90px] rounded-lg bg-white">
            <Image
              source={companyLogo ? { uri: companyLogo } : Images.cloudQuestion}
              className="w-[90px] h-[90px] rounded-lg"
            />
            {/* Upload Button */}
            <TouchableOpacity
              className="absolute right-1 bottom-1 bg-[#007AFF] rounded-2xl p-1"
              onPress={handleLogoUpload}
            >
              <MaterialIcons name="edit" size={15} color="white" />
            </TouchableOpacity>
          </View>
        </View>
        <View className="flex items-center">
          <Text className="mb-1 font-poppins">Signature</Text>
          <View className="relative w-[90px] h-[90px] rounded-lg bg-white">
            <Image
              source={
                signature
                  ? {
                      uri: signature,
                    }
                  : Images.cloudQuestion
              }
              className="w-[90px] h-[90px] rounded-lg"
            />
            {/* Upload Button */}
            <TouchableOpacity
              className="absolute right-1 bottom-1 bg-[#007AFF] rounded-2xl p-1"
              onPress={handleSignatureUpload}
            >
              <MaterialIcons name="edit" size={15} color="white" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <AlertAwesome alertState={alertState} setAlertState={setAlertState} />
    </>
  );
};

export default BusinessProfile;
