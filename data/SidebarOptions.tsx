import Icon from "react-native-vector-icons/MaterialIcons";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import FontAwesome6 from "react-native-vector-icons/FontAwesome6";

type ButtonRoute = "/home/dashboard" | "/home/client" | "/home/items" | "/home/invoices" | "/home/payments" | "/home/settings";

 export const buttons: { name: string; icon: JSX.Element; route: ButtonRoute }[] = [
    {
      name: "Dashboard",
      icon: <Icon name="home" size={30} />,
      route: "/home/dashboard",
    },
    {
      name: "Clients",
      icon: <FontAwesome name="user" size={30} />,
      route: "/home/client",
    },
    {
      name: "Items",
      icon: <FontAwesome6 name="hand-holding-heart" size={28} />,
      route: "/home/items",
    },
    {
      name: "Invoices",
      icon: <FontAwesome6 name="file-invoice" size={27} />,
      route: "/home/invoices",
    },
    {
      name: "Payments",
      icon: <FontAwesome6 name="wallet" size={27} />,
      route: "/home/payments",
    },
    {
      name: "Settings",
      icon: <Icon name="settings" size={30} />,
      route: "/home/settings",
    },
  ];