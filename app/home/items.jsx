/**
 * Author: NowIT Services - WON Apps
 * Date: 2025-03-11
 * Purpose: Handles item addition and view all items added in the app.
 */

import {
  View,
  Text,
  TouchableOpacity,
  Pressable,
  Switch,
  Platform,
  Image,
} from "react-native";
import React, { useState, useEffect, useCallback } from "react";
import Layout from "@/layout/Layout";
import Search from "@/components/common/Search";
import Icon from "react-native-vector-icons/MaterialIcons";
import SwipeList from "@/components/common/SwipeList";
import { useRouter } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import Loader from "@/components/common/Loader";
import {
  GetAllItems,
  SearchItemsByVid,
  ToggleItemStatus,
  ExportExcel,
} from "@/services/itemServices";
import { itemsFormData } from "@/data/formData/formData";
import AlertAwesome from "@/components/common/AlertAwesome";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Buffer } from "buffer";
import PaymentAlertModal from "@/components/PaymentAlertModal";

const Items = () => {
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

  const getAllItems = useCallback(async () => {
    setModalSpinnerVisible(true);
    await GetAllItems(auth.userId, auth.token)
      .then((res) => {
        if (res.data.success) {
          const formattedData = res.data.items.map((item, index) => ({
            itemId: item.product_id,
            key: item.product_id?.toString() || `${index}`, // Unique key
            text: `Item: ${item.product_name || "Unknown"}`,
            name: item.category || "Unknown",
            productPrice: item.price,
            status: item.status,
            avatar: item?.image?.image
              ? item?.image?.image
              : `https://eu.ui-avatars.com/api/?name=${item.product_name}&size=250`,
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
  }, [auth]);

  useEffect(() => {
    getAllItems();
  }, []);

  const [formData, setFormData] = useState(itemsFormData);
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);

  const handleToggleStatus = useCallback(
    async (itemId) => {
      setModalSpinnerVisible(true);
      try {
        const res = await ToggleItemStatus(itemId, auth.token);
        const newStatus = res.data.message.includes("inactive")
          ? "inactive"
          : "active";

        setFormData({ ...formData, status: newStatus });
        getAllItems();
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
    },
    [auth]
  );

  const [searchQuery, setSearchQuery] = useState("");

  const SearchItems = useCallback(async () => {
    await SearchItemsByVid(auth.userId, searchQuery, auth.token)
      .then((res) => {
        if (res.data.success) {
          const formattedData = res.data.items.map((item, index) => ({
            itemId: item.product_id,
            key: item.product_id?.toString() || `${index}`, // Unique key
            text: `Item: ${item.product_name || "Unknown"}`,
            name: item.category || "Unknown",
            productPrice: item.price,
            status: item.status,
            avatar: item?.image?.image
              ? item?.image?.image
              : `https://eu.ui-avatars.com/api/?name=${item.product_name}&size=250`,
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
  }, [searchQuery]);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      getAllItems();
    } else {
      if (searchQuery.length > 1) SearchItems();
    }
  }, [searchQuery]);

  const exportExcel = async () => {
    setModalSpinnerVisible(true);
    try {
      const response = await ExportExcel(auth.token);
      const excelFile = response.data.data;
      const fileUri = FileSystem.documentDirectory + "items_data.xlsx";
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
          pathname: "/home/items/[id]",
          params: {
            id: data.item.itemId,
          },
        });
      }}
    >
      <View className="flex flex-row items-center gap-2.5 w-[60%]">
        <Image
          source={{ uri: data.item.avatar }}
          style={{ width: 40, height: 40, borderRadius: 20 }}
        />
        <View>
          <Text className="font-poppins text-base">{data.item.text}</Text>
          <Text className="font-poppins text-sm font-medium">
            {data.item.name}
          </Text>
        </View>
      </View>
      <View>
        <Text className="font-poppins text-sm">₹ {data.item.productPrice}</Text>
      </View>
      <View>
        <Switch
          value={data.item.status === "active" ? true : false}
          onValueChange={() => handleToggleStatus(data.item.itemId)}
          trackColor={{ false: "#D3D3D3", true: "#1D61E7" }}
          thumbColor={data.item.status === "active" ? "#FFFFFF" : "#f4f3f4"}
        />
      </View>
    </Pressable>
  );

  return (
    <Layout>
      <View className={`py-5 relative h-full  custom-1024:pt-10`}>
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
                router.push("/home/items/addItems");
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
          <Text className="text-3xl">Items</Text>
        </View>
        <AlertAwesome alertState={alertState} setAlertState={setAlertState} />
        <PaymentAlertModal
          visible={paymentModalVisible}
          onClose={() => setPaymentModalVisible(false)}
        />
      </View>
    </Layout>
  );
};

export default Items;
