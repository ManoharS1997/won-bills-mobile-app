/**
 * Author: NowIT Services - WON Apps
 * Date: 2025-03-11
 * Purpose: View total clients, invoices, revenue, tax amount on cards and recent activities done through out the app.
 */

import { View, Text, Platform, Pressable, Dimensions } from "react-native";
import React, { useEffect, useState, useCallback } from "react";
import Layout from "@/layout/Layout";
import { SwipeListView } from "react-native-swipe-list-view";
import { useAuth } from "@/context/AuthContext";
import { GetAllInvoices } from "@/services/invoiceServices";
import { GetAllUsers } from "@/services/clientServices";
import {
  TotalRevenueData,
  RecentActivities,
  TotalTaxData,
} from "@/services/dashboardServices";
import Loader from "@/components/common/Loader";
import AlertAwesome from "@/components/common/AlertAwesome";
import { useRouter } from "expo-router";

interface FilteredItem {
  label: string;
  id: number | null;
  name: string | null;
}

const Dashboard = React.memo(() => {
  const { width } = Dimensions.get("window");
  const { auth } = useAuth();
  const router = useRouter();
  const [totalRevenueGot, setTotalRevenueGot] = useState(0);
  const [totaltaxGot, setTotalTaxGot] = useState(0);
  const [totalInvoicesGot, setTotalInvoicesGot] = useState(0);
  const [totalClientsGot, setTotalClientsGot] = useState(0);
  const [actvitiesGot, setActvitiesGot] = useState<FilteredItem[]>([]);
  const [isModalSpinnerVisible, setModalSpinnerVisible] = useState(false);
  const [alertState, setAlertState] = useState({
    show: false,
    title: "",
    message: "",
    type: "success",
  });

  const mappings: Record<string, { id: string; name: string }> = {
    users: { id: "user_id", name: "full_name" },
    items: { id: "product_id", name: "product_name" },
    invoices: { id: "invoice_id", name: "invoice_name" },
    payments: { id: "payment_id", name: "client_name" },
    clients: { id: "client_id", name: "client_name" },
  };

  const totalRevenue = useCallback(async () => {
    await TotalRevenueData(auth.userId || "", auth.token || "")
      .then((res) => {
        if (res.data.success) {
          setTotalRevenueGot(res.data.total_gross_amount);
        }
      })
      .catch((err: any) =>
        setAlertState({
          show: true,
          title: "Error",
          message: err.response?.data?.message || "An error occurred",
          type: "error",
        })
      );
  }, [auth.userId, auth.token]);

  const getFilteredData = (
    data: Record<string, any[]>,
    map: Record<string, { id: string; name: string }>
  ) => {
    return Object.keys(map).reduce<FilteredItem[]>((acc, key) => {
      if (Array.isArray(data[key]) && data[key].length > 0) {
        data[key].forEach((item) => {
          acc.push({
            label: key,
            id: item[map[key].id] ?? null,
            name: item[map[key].name] ?? null,
          });
        });
      }
      return acc;
    }, []);
  };

  const recentActivities = useCallback(async () => {
    await RecentActivities(auth.userId || "", auth.token || "")
      .then((res) => {
        if (res.data.success) {
          setActvitiesGot(getFilteredData(res.data.activities, mappings));
        }
      })
      .catch((err: any) =>
        setAlertState({
          show: true,
          title: "Error",
          message: err.response?.data?.message || "An error occurred",
          type: "error",
        })
      );
  }, [auth.userId, auth.token]);

  const totalInvoices = useCallback(async () => {
    await GetAllInvoices(auth.userId || "", auth.token || "")
      .then((res) => {
        if (res.data.success) {
          setTotalInvoicesGot(res.data.invoices.length);
        }
      })
      .catch((err: any) =>
        setAlertState({
          show: true,
          title: "Error",
          message: err.response?.data?.message || "An error occurred",
          type: "error",
        })
      );
  }, [auth.userId, auth.token]);

  const totalClients = useCallback(async () => {
    await GetAllUsers(auth.userId || "", auth.token || "")
      .then((res) => {
        if (res.data.success) {
          setTotalClientsGot(res.data.clients.length);
        }
      })
      .catch((err: any) =>
        setAlertState({
          show: true,
          title: "Error",
          message: err.response?.data?.message || "An error occurred",
          type: "error",
        })
      );
  }, [auth.userId, auth.token]);

  const totalTax = useCallback(async () => {
    await TotalTaxData(auth.userId || "", auth.token || "")
      .then((res) => {
        if (res.data.success) {
          setTotalTaxGot(res.data.total_tax_amount);
        }
      })
      .catch((err: any) =>
        setAlertState({
          show: true,
          title: "Error",
          message: err.response?.data?.message || "An error occurred",
          type: "error",
        })
      );
  }, [auth.userId, auth.token]);

  useEffect(() => {
    (async () => {
      setModalSpinnerVisible(true);
      try {
        await Promise.all([
          totalRevenue(),
          totalClients(),
          totalInvoices(),
          totalTax(),
          recentActivities(),
        ]);
      } finally {
        setModalSpinnerVisible(false);
      }
    })();
  }, []);

  const renderItem = (data: any) => (
    <Pressable
      onPress={() => {
        const route =
          data.item.label === "clients"
            ? "/home/client/[id]"
            : data.item.label === "items"
            ? "/home/items/[id]"
            : data.item.label === "invoices"
            ? "/home/invoices/[id]"
            : data.item.label === "payments"
            ? "/home/payments/[id]"
            : "/home/settings";

        router.push({
          pathname: route as any, // Casting the route as a constant
          params: { id: data.item.id },
        });
      }}
    >
      <View
        style={{
          marginBottom: 10,
          borderRadius: 20,
        }}
        className="bg-[#F0F0F0] p-4 custom-380:p-2 flex flex-row justify-between items-center"
      >
        <View className="flex flex-row items-center gap-2.5">
          <View>
            <Text className="font-poppins text-base font-semibold">
              {data.item.name || "Unknown"}
            </Text>
            <Text className="font-poppins">Id: {data.item.id}</Text>
          </View>
        </View>
        <Text className="font-poppins text-sm uppercase mx-5">
          {data.item.label}
        </Text>
      </View>
    </Pressable>
  );

  return (
    <Layout>
      <View className="py-5 relative h-full">
        <Loader
          setModalSpinnerVisible={setModalSpinnerVisible}
          isModalSpinnerVisible={isModalSpinnerVisible}
        />
        <View className="flex gap-5 custom-380:gap-2.5 custom-1024:px-10 my-5 custom-380:my-2.5">
          <View className="flex  flex-row justify-between w-full items-center">
            <View className="relative h-[8rem] custom-380:h-[7rem] bg-primary w-[48%] p-5 rounded-3xl">
              <Text className="text-lg text-white font-poppins">
                Total Clients
              </Text>
              <Text className="absolute text-white font-poppins bottom-5 right-5 text-3xl font-semibold">
                {totalClientsGot}
              </Text>
            </View>
            <View className="relative h-[8rem] custom-380:h-[7rem] bg-primary w-[48%] p-5 rounded-3xl">
              <Text className="text-lg text-white font-poppins">
                Total inovices
              </Text>
              <Text className="absolute text-white font-poppins bottom-5 right-5 text-3xl font-semibold">
                {totalInvoicesGot}
              </Text>
            </View>
          </View>
          <View className="relative h-[8rem] custom-380:h-[7rem] bg-primary w-full p-5 rounded-3xl">
            <Text className="text-2xl text-white font-poppins">
              Total Revenue
            </Text>
            <Text className="absolute text-white font-poppins bottom-5 right-[15%] text-3xl font-semibold">
              ₹ {totalRevenueGot}
            </Text>
          </View>
          <View className="relative h-[8rem] custom-380:h-[7rem] bg-primary w-full p-5 rounded-3xl">
            <Text className="text-2xl text-white font-poppins">
              Total Tax Amount
            </Text>
            <Text className="absolute text-white font-poppins bottom-5 right-[15%] text-3xl font-semibold">
              ₹ {totaltaxGot}
            </Text>
          </View>
        </View>

        {/* SwipeList component for displaying items */}
        <View className="mt-[1rem] custom-1024:px-10">
          <Text className="mb-2.5 font-semibold text-xl">Recents</Text>
          <SwipeListView
            data={actvitiesGot}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false} // Hide the scrollbar
            contentContainerStyle={{
              paddingBottom:
                Platform.OS === "ios"
                  ? 550
                  : width > 380
                  ? 550
                  : 480,
            }}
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
          <Text className="text-3xl">Dashboard</Text>
        </View>
        <AlertAwesome alertState={alertState} setAlertState={setAlertState} />
      </View>
    </Layout>
  );
});

export default Dashboard;
