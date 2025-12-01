import React from "react";
import { SwipeListView } from "react-native-swipe-list-view";
import NoResults from "./NoResults";
import { View } from "react-native";

interface ListDataItem {
  key: string;
  text: string; // text is now required
  name: string;
  phone: string;
  address: string;
  type: string;
  avatar: string;
}

interface SwipeProps {
  listData: ListDataItem[];
  renderItem: (data: any) => JSX.Element | null;
  renderHiddenItem: (data: any) => JSX.Element | null;
  isModalSpinnerVisible: boolean;
}

const SwipeList: React.FC<SwipeProps> = ({
  listData,
  renderItem,
  isModalSpinnerVisible,
}) => {
  return listData.length === 0 && !isModalSpinnerVisible ? (
    <NoResults />
  ) : (
    <SwipeListView
      data={listData}
      renderItem={renderItem}
      leftOpenValue={60}
      disableLeftSwipe
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 150 }}
      ListEmptyComponent={null}
      ListFooterComponent={<View />}
    />
  );
};

export default SwipeList;
