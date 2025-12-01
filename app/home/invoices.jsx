/**
 * Author: NowIT Services - WON Apps
 * Date: 2025-03-11
 * Purpose: Handles invoice addition and view all invoices added in the app.
 */

import {
  View,
  Text,
  TouchableOpacity,
  Platform,
  Pressable,
  Switch,
} from "react-native";
import React, { useState, useEffect, useCallback } from "react";
import Layout from "@/layout/Layout";
import Search from "@/components/common/Search";
import Icon from "react-native-vector-icons/MaterialIcons";
import SwipeList from "@/components/common/SwipeList";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Ionicons from "react-native-vector-icons/Ionicons";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { useAuth } from "@/context/AuthContext";
import {
  CreateInvoiceId,
  GetAllInvoices,
  ToggleInvoiceStatus,
  SearchInvoicesByVid,
} from "@/services/invoiceServices";
import { itemsFormData } from "@/data/formData/formData";
import Loader from "@/components/common/Loader";
import { SelectInvoiceTemplate } from "@/constant/SelectInvoiceTemplate";
import AlertAwesome from "@/components/common/AlertAwesome";
import PaymentAlertModal from "@/components/PaymentAlertModal";

const Invoices = () => {
  const router = useRouter();
  const { auth } = useAuth();
  const [isModalSpinnerVisible, setModalSpinnerVisible] = useState(false);
  const [listData, setListData] = useState([]);
  const [listPdfData, setListPdfData] = useState([]);
  const [alertState, setAlertState] = useState({
    show: false,
    title: "",
    message: "",
    type: "success",
  });
  const [templateId, setTemplateId] = useState("1");

  const getAllInvoices = useCallback(async () => {
    setModalSpinnerVisible(true);
    await GetAllInvoices(auth.userId, auth.token)
      .then((res) => {
        if (res.data.success) {
          const formattedData = res.data.invoices.map((invoice, index) => ({
            invoiceId: invoice.invoice_id,
            key: invoice.invoice_id?.toString() || `${index}`, // Unique key
            text: `Invoice: ${invoice.invoice_name || "Unknown"}`,
            productPrice: invoice.gross_amount,
            status: invoice.status,
          }));
          setListData(formattedData);
          setListPdfData(res.data.invoices);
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
    getAllInvoices();
  }, []);

  useEffect(() => {
    const getStoredTemplate = async () => {
      try {
        const storedTemplate = await AsyncStorage.getItem("selectedTemplate");
        if (storedTemplate) {
          setTemplateId(storedTemplate); // Set the retrieved value
        }
      } catch (error) {
        setAlertState({
          show: true,
          title: "Error",
          message: error.response?.data?.message || "An error occurred",
          type: "error",
        });
      }
    };

    getStoredTemplate();
  }, []);

  const [formData, setFormData] = useState(itemsFormData);
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);

  const createInvoiceId = useCallback(async () => {
    if (auth.freeTrial === "true" || auth.isSubscribed === "true") {
      setModalSpinnerVisible(true);
      try {
        const invoiceCheck = await AsyncStorage.getItem("invoices");
        if (!invoiceCheck) {
          const res = await CreateInvoiceId(auth.userId, auth.token || "");
          if (res.data.success) {
            const invoiceId = res.data.invoiceId;

            await AsyncStorage.setItem("invoices", JSON.stringify(invoiceId)); // Ensure it's stored before using
            router.push({
              pathname: "/home/invoices/addInvoices",
              params: { id: invoiceId },
            });
          }
        } else {
          router.push({
            pathname: "/home/invoices/addInvoices",
            params: { id: JSON.parse(invoiceCheck) },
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
    async (invoiceId) => {
      setModalSpinnerVisible(true);
      try {
        const res = await ToggleInvoiceStatus(invoiceId, auth.token);
        const newStatus = res.data.message.includes("inactive")
          ? "inactive"
          : "active";

        setFormData({ ...formData, status: newStatus });
        getAllInvoices();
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
    await SearchInvoicesByVid(auth.userId, searchQuery, auth.token)
      .then((res) => {
        if (res.data.success) {
          const formattedData = res.data.invoices.map((invoice, index) => ({
            invoiceId: invoice.product_id,
            key: invoice.product_id?.toString() || `${index}`, // Unique key
            text: `Invoice: ${invoice.invoice_name || "Unknown"}`,
            productPrice: invoice.gross_amount,
            status: invoice.status,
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
      getAllInvoices();
    } else {
      if (searchQuery.length > 1) SearchItems();
    }
  }, [searchQuery]);

  const [pdfUri, setPdfUri] = useState("");

  const generatePdf = async () => {
    if (listPdfData) {
      const htmlContent = SelectInvoiceTemplate(listPdfData[0], templateId);

      try {
        const { uri } = await Print.printToFileAsync({ html: htmlContent });
        setPdfUri(uri);
      } catch (error) {
        setAlertState({
          show: true,
          title: "Error",
          message: error.response?.data?.message || "Failed to generate pdf",
          type: "error",
        });
      }
    }
  };

  const sharePdf = async (uri) => {
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri);
    } else {
      setAlertState({
        show: true,
        title: "Error",
        message: "Sharing is not available in this device.",
        type: "error",
      });
    }
  };

  useEffect(() => {
    generatePdf();
  }, [listPdfData, templateId]);

  const renderItem = (data) => (
    <Pressable
      style={{
        marginBottom: 10,
        borderRadius: 20,
      }}
      className="bg-[#F0F0F0] p-4 flex flex-row justify-between items-center"
      onPress={() =>
        router.push({
          pathname: "/home/invoices/[id]",
          params: { id: data.item.invoiceId },
        })
      }
    >
      <View className="flex flex-row items-center gap-2.5">
        <View className="w-[60%]">
          <Text className="font-poppins text-base font-medium">
            {data.item.text}
          </Text>
        </View>
      </View>
      <View>
        <Text className="font-poppins text-sm">₹ {data.item.productPrice}</Text>
      </View>
      <View className="flex flex-row items-center gap-2.5">
        {pdfUri && (
          <TouchableOpacity onPress={() => sharePdf(pdfUri)}>
            <Text>
              <Ionicons name="share-social-outline" size={20} />{" "}
            </Text>
          </TouchableOpacity>
        )}
        <Switch
          value={data.item.status === "active" ? true : false}
          onValueChange={() => handleToggleStatus(data.item.invoiceId)}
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
            onPress={createInvoiceId}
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
          <Text className="text-3xl">Invoices</Text>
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

export default Invoices;
