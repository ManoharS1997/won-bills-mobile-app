import { Alert } from "react-native";
import * as FileSystem from "expo-file-system";
import * as ImagePicker from "expo-image-picker";

export const pickImage = async () => {
  // Request permission
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== "granted") {
    Alert.alert("Permission Denied", "Allow access to upload an image.");
    return;
  }

  // Open image picker
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
  });

  if (result?.assets && result.assets.length > 0) {
    const image = result.assets[0];

    // Read file and convert it to a Blob
    const fileInfo = await FileSystem.getInfoAsync(image.uri);
    if (!fileInfo.exists) {
      return;
    }

    const fileType = image.mimeType || "image/jpeg";
    const fileUri = image.uri;

    const formData = new FormData();
    formData.append("image", {
      uri: fileUri,
      name: image.fileName || "upload.jpg",
      type: fileType,
    } as any);

    return formData
  }
  return { message: "Error Occured" };
};
