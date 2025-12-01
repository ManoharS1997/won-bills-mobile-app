import { View, Text, TextInput } from "react-native";
import React from "react";
import Icon from "react-native-vector-icons/MaterialIcons";

interface SearchProps {
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
}

const Search: React.FC<SearchProps> = ({ setSearchQuery }) => {
  return (
    <View className="flex flex-row items-center justify-between px-4 w-[65%] h-12 max-370:w-[70%]  rounded-[4rem] bg-[#F0F0F0]">
      <View className="flex-1 flex flex-row items-center justify-start z-50">
        <Icon name="search" size={30} />
        <TextInput
          placeholder="Search"
          placeholderTextColor="#6F7789"
          className="text-sm font-poppins text-black-300 ml-2 flex-1"
          onChangeText={(text:string) => setSearchQuery(text)} // Corrected here
        />
      </View>
    </View>
  );
};

export default Search;
