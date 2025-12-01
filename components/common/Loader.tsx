import React from "react";
import { View, ActivityIndicator, Modal } from "react-native";

interface LoaderProps {
  isModalSpinnerVisible: boolean;
  setModalSpinnerVisible: (visible: boolean) => void;
}

const Loader: React.FC<LoaderProps> = ({ isModalSpinnerVisible, setModalSpinnerVisible }) => {
  return (
    <Modal
      transparent
      visible={isModalSpinnerVisible}
      onRequestClose={() => setModalSpinnerVisible(false)}
    >
      <View className="flex-1 justify-center items-center bg-black/50">
        <ActivityIndicator size="large" color="#1D61E7" />
      </View>
    </Modal>
  );
};

export default Loader;
