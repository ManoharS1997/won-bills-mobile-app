import React from "react";
import { View, Text, Image } from "react-native";

import Images from "@/constant/Images";
const NoResults = () => {
  return (
    <View className="flex items-center justify-center my-5 w-full h-[50vh]">
      <Image
        source={Images.noResults}
        className="w-1/2 h-1/2"
        resizeMode="contain"
      />
      <Text className="text-2xl font-rubik-bold text-black-300 mt-5">
        No Result
      </Text>
      <Text className="text-base text-black-100 mt-2">
        We could not find any result
      </Text>
    </View>
  );
};

export default NoResults;
