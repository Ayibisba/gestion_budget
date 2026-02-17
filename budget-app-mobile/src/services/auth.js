import AsyncStoragefrom  from "@react-native-async-storage/async-storage";

export const logout = async () => {
  await AsyncStorage.multiRemove(["token", "userId", "userName"]);
};