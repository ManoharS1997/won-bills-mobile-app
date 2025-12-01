import AwesomeAlert from "react-native-awesome-alerts";
import React from "react";

interface AlertProps {
  alertState: {
    show: boolean;
    title: string;
    message: string;
    type: string;
  };
  setAlertState: React.Dispatch<
    React.SetStateAction<{
      show: boolean;
      title: string;
      message: string;
      type: string;
    }>
  >;
}

const AlertAwesome: React.FC<AlertProps> = ({ alertState, setAlertState }) => {
  return (
    <AwesomeAlert
      show={alertState.show}
      showProgress={false}
      title={alertState.title}
      message={alertState.message}
      closeOnTouchOutside={true}
      closeOnHardwareBackPress={false}
      showConfirmButton={true}
      confirmText="OK"
      confirmButtonColor={alertState.type === "success" ? "#4CAF50" : "#F44336"}
      onConfirmPressed={() => setAlertState({ ...alertState, show: false })}
    />
  );
};

export default AlertAwesome;
