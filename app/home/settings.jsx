/**
 * Author: NowIT Services - WON Apps
 * Date: 2025-03-11
 * Purpose: Handles all the settings in the app.
 */

import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  Alert,
} from "react-native";
import { List } from "react-native-paper";
import Layout from "@/layout/Layout";
import { GetMyProfile } from "@/services/settingsServices";
import ChangePassword from "@/components/settings/ChangePassword";
import Loader from "@/components/common/Loader";
import InvoiceTemplate from "@/components/settings/InvoiceTemplate";
import InviteEmail from "@/components/settings/InviteEmail";
import KycDetails from "@/components/settings/KycDetails";
import MyProfile from "@/components/settings/MyProfile";
import BusinessProfile from "@/components/settings/BusinessProfile";
import { useAuth } from "@/context/AuthContext";
import Faqs from "@/components/settings/Faqs";
import AlertsAndNotify from "@/components/settings/AlertsAndNotify";

const Settings = () => {
  const { auth } = useAuth();
  const [expanded, setExpanded] = useState(null);
  const handleAccordionPress = (id) => {
    setExpanded(expanded === id ? null : id);
  };
  const [isModalSpinnerVisible, setModalSpinnerVisible] = useState(false);

  const [userData, setUserData] = useState();

  const getUserDetails = useCallback(async () => {
    setModalSpinnerVisible(true);
    await GetMyProfile(auth.userId, auth.token)
      .then((res) => {
        const apiData = res.data.data;
        if (res.data.success) {
          setUserData(apiData);
        } else {
          setFormData(invoiceFormData);
        }
      })
      .catch((err) =>
        Alert.alert(err.response.data.message || "Something went wrong")
      )
      .finally(() => setModalSpinnerVisible(false));
  }, [auth.userId, auth.token]);

  useEffect(() => {
    getUserDetails();
  }, []);

  return (
    <Layout>
      <View className="py-5 relative h-full custom-1024:pt-10">
        <Loader
          setModalSpinnerVisible={setModalSpinnerVisible}
          isModalSpinnerVisible={isModalSpinnerVisible}
        />
        <ScrollView
          showsVerticalScrollIndicator={false} // Hide the scrollbar
          contentContainerStyle={{
            paddingBottom: 80,
          }}
        >
          <View className="custom-1024:px-10">
            <List.Section style={{ backgroundColor: "white" }}>
              {/* My Profile */}
              <List.Accordion
                title="My Profile"
                titleStyle={{
                  color: "black",
                  fontWeight: "500",
                }}
                style={{
                  backgroundColor: "#d4e3fc",
                  marginBottom: 20,
                  borderRadius: 10,
                }}
                expanded={expanded === 1}
                onPress={() => handleAccordionPress(1)}
              >
                <View style={styles.form}>
                  <MyProfile
                    userData={userData}
                    getUserDetails={getUserDetails}
                    setModalSpinnerVisible={setModalSpinnerVisible}
                  />
                </View>
              </List.Accordion>

              {/* Change Password */}
              <List.Accordion
                title="Change Password"
                expanded={expanded === 2}
                titleStyle={{
                  color: "black",
                  fontWeight: "500",
                }}
                style={{
                  backgroundColor: "#d4e3fc",
                  marginBottom: 20,
                  borderRadius: 10,
                }}
                onPress={() => handleAccordionPress(2)}
              >
                <View style={styles.form}>
                  <ChangePassword
                    setModalSpinnerVisible={setModalSpinnerVisible}
                  />
                </View>
              </List.Accordion>

              {/* Business Profile */}
              <List.Accordion
                title="Business Profile"
                expanded={expanded === 3}
                titleStyle={{
                  color: "black",
                  fontWeight: "500",
                }}
                style={{
                  backgroundColor: "#d4e3fc",
                  marginBottom: 20,
                  borderRadius: 10,
                }}
                onPress={() => handleAccordionPress(3)}
              >
                <View style={styles.form}>
                  <BusinessProfile
                    getUserDetails={getUserDetails}
                    companyLogo={userData?.company_logo?.image}
                    signature={userData?.signature?.image}
                    setModalSpinnerVisible={setModalSpinnerVisible}
                    userData={userData?.company_details}
                  />
                </View>
              </List.Accordion>

              {/* KYC Details */}
              <List.Accordion
                title="KYC Details"
                expanded={expanded === 4}
                titleStyle={{
                  color: "black",
                  fontWeight: "500",
                }}
                style={{
                  backgroundColor: "#d4e3fc",
                  marginBottom: 20,
                  borderRadius: 10,
                }}
                onPress={() => handleAccordionPress(4)}
              >
                <View style={styles.form}>
                  <KycDetails setModalSpinnerVisible={setModalSpinnerVisible} />
                </View>
              </List.Accordion>

              {/* Alerts & Notifications */}
              <List.Accordion
                title="Alerts & Notifications"
                expanded={expanded === 5}
                titleStyle={{
                  color: "black",
                  fontWeight: "500",
                }}
                style={{
                  backgroundColor: "#d4e3fc",
                  marginBottom: 20,
                  borderRadius: 10,
                }}
                onPress={() => handleAccordionPress(5)}
              >
                <View style={styles.form}>
                  <AlertsAndNotify
                    setModalSpinnerVisible={setModalSpinnerVisible}
                  />
                </View>
              </List.Accordion>

              {/* Invoice Templates */}
              <List.Accordion
                title="Invoice Templates"
                expanded={expanded === 6}
                titleStyle={{
                  color: "black",
                  fontWeight: "500",
                }}
                style={{
                  backgroundColor: "#d4e3fc",
                  marginBottom: 20,
                  borderRadius: 10,
                }}
                onPress={() => handleAccordionPress(6)}
              >
                <View style={styles.form}>
                  <InvoiceTemplate />
                </View>
              </List.Accordion>

              {/* Invite */}
              <List.Accordion
                title="Invite"
                titleStyle={{
                  color: "black",
                  fontWeight: "500",
                }}
                expanded={expanded === 7}
                style={{
                  backgroundColor: "#d4e3fc",
                  marginBottom: 20,
                  borderRadius: 10,
                }}
                onPress={() => handleAccordionPress(7)}
              >
                <View style={styles.form}>
                  <InviteEmail
                    setModalSpinnerVisible={setModalSpinnerVisible}
                  />
                </View>
              </List.Accordion>

              {/* FAQ */}
              <List.Accordion
                title="FAQ"
                titleStyle={{
                  color: "black",
                  fontWeight: "500",
                }}
                expanded={expanded === 8}
                style={{
                  backgroundColor: "#d4e3fc",
                  marginBottom: 20,
                  borderRadius: 10,
                }}
                onPress={() => handleAccordionPress(8)}
              >
                <View style={styles.form}>
                  <Faqs />
                </View>
              </List.Accordion>

              {/* Contact Us */}
              <List.Accordion
                title="Contact Us"
                titleStyle={{
                  color: "black",
                  fontWeight: "500",
                }}
                expanded={expanded === 9}
                style={{
                  backgroundColor: "#d4e3fc",
                  marginBottom: 20,
                  borderRadius: 10,
                }}
                onPress={() => handleAccordionPress(9)}
              >
                <View style={styles.form}>
                  <Text>admin@nowitservices.com</Text>
                </View>
              </List.Accordion>
            </List.Section>
          </View>
        </ScrollView>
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
          <Text className="text-3xl">Settings</Text>
        </View>
      </View>
    </Layout>
  );
};

export default Settings;

const styles = StyleSheet.create({
  form: {
    padding: 15,
    borderRadius: 5,
    marginTop: -20,
    backgroundColor: "#f8f9fa",
    marginBottom: 20,
  },
});
