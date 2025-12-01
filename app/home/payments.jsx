/**
 * Author: NowIT Services - WON Apps
 * Date: 2025-03-11
 * Purpose: Handles payment addition and view all payments added in the app.
 */

import {
  View,
  Text,
  TouchableOpacity,
  Pressable,
  Switch,
  Platform,
  FlatList,
} from "react-native";
import React, { useState, useEffect, useCallback } from "react";
import Layout from "@/layout/Layout";
import Search from "@/components/common/Search";
import Icon from "react-native-vector-icons/MaterialIcons";
import SwipeList from "@/components/common/SwipeList";
import { useRouter } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Loader from "@/components/common/Loader";
import {
  GetAllPayments,
  CreatePaymentsId,
  SearchPaymentsByVid,
  TogglePaymentStatus,
} from "@/services/paymentServices";
import { paymentFormData } from "@/data/formData/formData";
import AlertAwesome from "@/components/common/AlertAwesome";
import PaymentAlertModal from "@/components/PaymentAlertModal";

const Payments = () => {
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
    await GetAllPayments(auth.userId, auth.token)
      .then((res) => {
        if (res.data.success) {
          const formattedData = res.data.payments.map((payment, index) => ({
            paymentId: payment.payment_id,
            key: payment.payment_id?.toString() || `${index}`, // Unique key
            text: `${payment.mode_of_payment || "Unknown"}`,
            name: payment.client_name || "Unknown",
            productPrice: payment.invoice_amount,
            status: payment.status,
          }));
          setListData(formattedData);
        }
      })
      .catch((err) =>
        setAlertState({
          show: true,
          title: "Error",
          message: err.response.data.message,
          type: "error",
        })
      )
      .finally(() => setModalSpinnerVisible(false));
  }, [auth]);

  useEffect(() => {
    getAllItems();
  }, []);

  const [formData, setFormData] = useState(paymentFormData);
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);

  const createPaymentsId = useCallback(async () => {
    if (auth.freeTrial === "true" || auth.isSubscribed === "true") {
      setModalSpinnerVisible(true);
      try {
        const paymentCheck = await AsyncStorage.getItem("payments");
        if (!paymentCheck) {
          const res = await CreatePaymentsId(auth.userId, auth.token);
          if (res.data.success) {
            const paymentId = res.data.paymentId;

            await AsyncStorage.setItem("payments", JSON.stringify(paymentId)); // Ensure it's stored before using
            router.push({
              pathname: "/home/payments/addPayments",
              params: { id: paymentId },
            });
          }
        } else {
          router.push({
            pathname: "/home/payments/addPayments",
            params: { id: JSON.parse(paymentCheck) },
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
  }, [auth]);

  const handleToggleStatus = useCallback(
    async (paymentId) => {
      setModalSpinnerVisible(true);
      try {
        const res = await TogglePaymentStatus(
          paymentId,
          auth.userId,
          auth.token
        );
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
    await SearchPaymentsByVid(auth.userId, searchQuery, auth.token)
      .then((res) => {
        if (res.data.success) {
          const formattedData = res.data.payments.map((payment, index) => ({
            paymentId: payment.payment_id,
            key: payment.payment_id?.toString() || `${index}`, // Unique key
            text: `${payment.mode_of_payment || "Unknown"}`,
            name: payment.client_name || "Unknown",
            productPrice: payment.invoice_amount,
            status: payment.status,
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

  const renderItem = (data) => (
    <Pressable
      style={{
        marginBottom: 10,
        borderRadius: 20,
      }}
      className="bg-[#F0F0F0] p-4 flex flex-row justify-between items-center"
      onPress={() => {
        router.push({
          pathname: "/home/payments/[id]",
          params: { id: data.item.paymentId },
        });
      }}
    >
      <View className="flex flex-row items-center gap-2.5">
        <View className="w-[65%]">
          <Text className="font-poppins text-xs">
            Payment:{" "}
            <Text className="uppercase font-medium">
              {data.item.text.replace("_", " ")}
            </Text>
          </Text>
          <Text className="font-poppins text-sm font-semibold">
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
          onValueChange={() => handleToggleStatus(data.item.paymentId)}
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
            onPress={createPaymentsId}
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
          <Text className="text-3xl">Payments</Text>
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

export default Payments;
