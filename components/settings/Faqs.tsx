import React, { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import Collapsible from "react-native-collapsible";

const faqs = [
  {
    question: "Does WON BILLS have a referral program?",
    answer:
      "Yes! WON BILLS offers a referral program where you can earn rewards for referring new users. When someone you refer signs up and uses the app, both you and the new user can benefit from exclusive discounts or bonuses.",
  },
  {
    question: "Can I include tax on my invoices in WON BILLS?",
    answer:
      "Yes, WON BILLS allows you to include taxes on your invoices, ensuring accurate billing. You can customize each invoice to reflect your specific tax requirements.",
  },
  {
    question: "Can I schedule invoices with WON BILLS?",
    answer:
      "Yes! WON BILLS allows you to automate and schedule invoices, saving you time on repetitive tasks.",
  },
  {
    question: "Can I customize my invoices?",
    answer:
      "Yes! WON BILLS offers personalized invoice templates, allowing you to add your logo, branding, and specific details.",
  },
  {
    question: "Is customer data secure in WON BILLS?",
    answer:
      "Yes, customer data is protected with robust security measures, ensuring compliance with privacy regulations and safe data handling.",
  },
  {
    question: "Can clients pay directly through WON BILLS?",
    answer:
      "Yes, WON BILLS supports multiple payment methods, allowing clients to pay directly through the invoice payment link.",
  },
];

const Faqs = () => {
  const [activeIndex, setActiveIndex] = useState(null);

  const toggleAccordion = (index: any) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <ScrollView className="w-full py-4">
      {faqs.map((faq, index) => (
        <View key={index} className="mb-2.5 border-b border-gray-300">
          <TouchableOpacity
            onPress={() => toggleAccordion(index)}
            className="py-2"
          >
            <Text className="text-lg font-semibold text-primary">
              {faq.question}
            </Text>
          </TouchableOpacity>
          <Collapsible collapsed={activeIndex !== index}>
            <View className="py-2">
              <Text className="text-gray-700">{faq.answer}</Text>
            </View>
          </Collapsible>
        </View>
      ))}
    </ScrollView>
  );
};

export default Faqs;
