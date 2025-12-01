import { TouchableOpacity, StyleSheet, View, Text, Alert } from "react-native";
import React, { useEffect, useState } from "react";
import { Checkbox } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";

const InvoiceTemplate = () => {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  // Load stored template when component mounts
  useEffect(() => {
    const loadTemplate = async () => {
      try {
        const storedTemplate = await AsyncStorage.getItem("selectedTemplate");
        if (storedTemplate) {
          setSelectedTemplate(
            storedTemplate === "1"
              ? "Template 1"
              : storedTemplate === "2"
              ? "Template 2"
              : storedTemplate === "3"
              ? "Template 3"
              : "Template 1" // Default fallback
          );
        } else {
          setSelectedTemplate("Template 1"); // Default if nothing is stored
        }
      } catch (error: any) {
        Alert.alert("Error loading template:", error.message);
      }
    };

    loadTemplate();
  }, []);

  // Store the selected template in AsyncStorage when it changes
  useEffect(() => {
    const storeTemplate = async () => {
      try {
        if (selectedTemplate) {
          const templateValue =
            selectedTemplate === "Template 1"
              ? "1"
              : selectedTemplate === "Template 2"
              ? "2"
              : "3"; // Default to "Template 3" if no match

          await AsyncStorage.setItem("selectedTemplate", templateValue);
        }
      } catch (error: any) {
        Alert.alert("Error storing template:", error.message);
      }
    };

    if (selectedTemplate) {
      storeTemplate();
    }
  }, [selectedTemplate]);

  return (
    <View>
      {["Template 1", "Template 2", "Template 3"].map((template, index) => (
        <TouchableOpacity
          key={index}
          style={styles.templateBox}
          onPress={() => setSelectedTemplate(template)}
        >
          <Checkbox
            color="black"
            status={selectedTemplate === template ? "checked" : "unchecked"}
          />
          <Text>{template}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default InvoiceTemplate;

const styles = StyleSheet.create({
  templateBox: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    backgroundColor: "#ffffff",
    marginVertical: 5,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#ddd",
  },
});
