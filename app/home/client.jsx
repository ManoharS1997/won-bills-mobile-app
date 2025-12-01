/**
 * Author: NowIT Services - WON Apps
 * Date: 2025-03-11
 * Purpose: Handles client addition and view all clients added in the app.
 */

import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Pressable,
  Switch,
  Platform,
} from "react-native";
import { clientFormData } from "@/data/formData/formData";
import React, { useState, useEffect, useCallback } from "react";
import Layout from "@/layout/Layout";
import Search from "@/components/common/Search";
import Icon from "react-native-vector-icons/MaterialIcons";
import SwipeList from "@/components/common/SwipeList";
import { useRouter } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import {
  CreateClientId,
  ExportExcel,
  GetAllUsers,
  SearchClientsByVid,
  ToggleClientStatus,
} from "@/services/clientServices";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Loader from "@/components/common/Loader";
import AlertAwesome from "@/components/common/AlertAwesome";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Buffer } from "buffer";
import PaymentAlertModal from "@/components/PaymentAlertModal";

const Client = React.memo(() => {
  const router = useRouter();
  const { auth } = useAuth();
  const [isModalSpinnerVisible, setModalSpinnerVisible] = useState(false);
  const [listData, setListData] = useState([]);
  const [alertState, setAlertState] = useState({
    show: false,
    title: "",
    message: "",
    type: "success",
  });

  const getAllUsers = useCallback(async () => {
    setModalSpinnerVisible(true);
    await GetAllUsers(auth.userId, auth.token)
      .then((res) => {
        if (res.data.success) {
          const formattedData = res.data.clients.map((client, index) => ({
            clientId: client.client_id,
            key: client.client_id?.toString() || `${index}`, // Unique key
            text: `Client: ${client.client_name || "Unknown"}`,
            name: client.client_name || "Unknown",
            phone:
              client.mobile_number?.dialCode && client.mobile_number?.number
                ? `${client.mobile_number.dialCode} ${client.mobile_number.number}`
                : "No Phone Available",
            address: client.office_address
              ? `${client.office_address.city}`
              : "No Address Available",
            type: "Client", // Adjust if you have a type field
            avatar: client.profile_picture?.image
              ? client.profile_picture?.image
              : `https://eu.ui-avatars.com/api/?name=${client.client_name}&size=250`,
            status: client.status,
          }));
          setListData(formattedData);
        }
      })
      .catch((err) =>
        setAlertState({
          show: true,
          title: "Error",
          message: err.response?.data?.message || "An error occurred",
          type: "error",
        })
      )
      .finally(() => setModalSpinnerVisible(false));
  });

  useEffect(() => {
    getAllUsers();
  }, []);

  const [formData, setFormData] = useState(clientFormData);
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);

  const createClientId = useCallback(async () => {
    if (auth.freeTrial === "true" || auth.isSubscribed === "true") {
      setModalSpinnerVisible(true);
      try {
        const clientCheck = await AsyncStorage.getItem("client");
        if (!clientCheck) {
          const res = await CreateClientId(auth.userId, auth.token);
          if (res.data.success) {
            const clientId = res.data.clientId;

            await AsyncStorage.setItem("client", JSON.stringify(clientId)); // Ensure it's stored before using
            router.push({
              pathname: "/home/client/addClient",
              params: { isClientId: clientId },
            });
          }
        } else {
          router.push({
            pathname: "/home/client/addClient",
            params: { isClientId: JSON.parse(clientCheck) },
          });
        }
      } catch (err) {
        setAlertState({
          show: true,
          title: "Error",
          message: err.response?.data?.message || "An error occurred",
          type: "error",
        });
      } finally {
        setModalSpinnerVisible(false);
      }
    } else {
      setPaymentModalVisible(true);
    }
  });

  const handleToggleStatus = async (clientId) => {
    setModalSpinnerVisible(true);

    try {
      const res = await ToggleClientStatus(clientId, auth.token);
      const newStatus = res.data.message.includes("inactive")
        ? "inactive"
        : "active";

      setFormData({ ...formData, status: newStatus });
      getAllUsers();
    } catch (err) {
      setAlertState({
        show: true,
        title: "Error",
        message: err.response?.data?.message || "Something went wrong",
        type: "error",
      });
    } finally {
      setModalSpinnerVisible(false);
    }
  };

  const [searchQuery, setSearchQuery] = useState("");

  const SearchClients = useCallback(async () => {
    await SearchClientsByVid(auth.userId, searchQuery, auth.token)
      .then((res) => {
        if (res.data.success) {
          const formattedData = res.data.data.map((client, index) => ({
            clientId: client.client_id,
            key: client.client_id?.toString() || `${index}`, // Unique key
            text: `Client: ${client.client_name || "Unknown"}`,
            name: client.client_name || "Unknown",
            phone:
              client.mobile_number?.dialCode && client.mobile_number?.number
                ? `${client.mobile_number.dialCode} ${client.mobile_number.number}`
                : "No Phone Available",
            address: client.office_address
              ? `${client.office_address.city}`
              : "No Address Available",
            type: "Client", // Adjust if you have a type field
            avatar: client.profile_picture?.image
              ? client.profile_picture?.image
              : `https://eu.ui-avatars.com/api/?name=${client.client_name}&size=250`,
            status: client.status,
          }));
          setListData(formattedData);
        }
      })
      .catch((err) =>
        setAlertState({
          show: true,
          title: "Error",
          message: err.response?.data?.message || "An error occurred",
          type: "error",
        })
      );
  });

  useEffect(() => {
    if (searchQuery.trim() === "") {
      getAllUsers();
    } else {
      if (searchQuery.length > 1) SearchClients();
    }
  }, [searchQuery]);

  const exportExcel = async () => {
    setModalSpinnerVisible(true);
    try {
      const response = await ExportExcel(auth.token);
      const excelFile = response.data.data;
      const fileUri = FileSystem.documentDirectory + "clients_data.xlsx";
      await FileSystem.writeAsStringAsync(
        fileUri,
        Buffer.from(excelFile).toString("base64"),
        {
          encoding: FileSystem.EncodingType.Base64,
        }
      );

      await Sharing.shareAsync(fileUri);
    } catch (err) {
      setAlertState({
        show: true,
        title: "Error",
        message: err.response?.data?.message || "Something went wrong",
        type: "error",
      });
    } finally {
      setModalSpinnerVisible(false);
    }
  };

  const renderItem = (data) => (
    <Pressable
      style={{
        marginBottom: 10,
        borderRadius: 20,
      }}
      className="bg-[#F0F0F0] p-4 flex flex-row justify-between items-center"
      onPress={() => {
        router.push({
          pathname: "/home/client/[id]",
          params: { id: data.item.clientId },
        });
      }}
    >
      <View className="flex flex-row items-center gap-2.5 w-[50%]">
        <Image
          source={{ uri: data.item.avatar }}
          style={{ width: 40, height: 40, borderRadius: 20 }}
        />
        <View>
          <Text className="font-poppins text-sm">{data.item.phone}</Text>
          <Text className="font-poppins font-medium">{data.item.name}</Text>
        </View>
      </View>
      <View>
        <Text className="font-poppins text-sm">{data.item.address}</Text>
      </View>
      <View>
        <Switch
          value={data.item.status === "active" ? true : false}
          onValueChange={() => handleToggleStatus(data.item.clientId)}
          trackColor={{ false: "#D3D3D3", true: "#1D61E7" }}
          thumbColor={data.item.status === "active" ? "#FFFFFF" : "#f4f3f4"}
        />
      </View>
    </Pressable>
  );

  return (
    <Layout>
      <View className={`py-5 relative h-full custom-1024:pt-10`}>
        <Loader
          setModalSpinnerVisible={setModalSpinnerVisible}
          isModalSpinnerVisible={isModalSpinnerVisible}
        />
        {/* Search bar and Add button */}
        <View className="flex flex-row justify-between items-center custom-1024:px-10">
          <Search setSearchQuery={setSearchQuery} />
          <TouchableOpacity
            className="p-2 rounded-full bg-[#F0F0F0]"
            onPress={exportExcel}
          >
            <Icon name="download" size={30} />
          </TouchableOpacity>
          <TouchableOpacity
            className="p-2 rounded-full bg-[#F0F0F0]"
            onPress={() => {
              if (auth.freeTrial === "true" || auth.isSubscribed === "true") {
                router.push("/home/client/addClient");
              } else {
                setPaymentModalVisible(true);
              }
            }}
          >
            <Icon name="add" size={30} />
          </TouchableOpacity>
        </View>

        {/* SwipeList component for displaying items */}
        <View className="mt-[1rem] custom-1024:px-10">
          <SwipeList
            listData={listData}
            renderItem={renderItem}
            isModalSpinnerVisible={isModalSpinnerVisible}
          />
        </View>

        <View
          style={{
            position: "absolute",
            bottom: 0,
            height: Platform.OS === "ios" ? 100 : 120,
            paddingTop: 10,
            borderTopWidth: 1,
            borderTopColor: "#eee",
          }}
          className="bg-white w-full flex justify-start items-center"
        >
          <Text className="text-3xl">Clients</Text>
        </View>
        <AlertAwesome alertState={alertState} setAlertState={setAlertState} />
        <PaymentAlertModal
          visible={paymentModalVisible}
          onClose={() => setPaymentModalVisible(false)}
        />
      </View>
    </Layout>
  );
});

export default Client;
