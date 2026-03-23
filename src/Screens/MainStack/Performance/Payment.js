// import {useStripe} from '@stripe/stripe-react-native';
// import {useEffect, useState} from 'react';
// import {ActivityIndicator, Alert, Button, TextInput, View} from 'react-native';
// import colors from '../../../styles/colors';
// import {showError, showSucess} from '../../../utils/helperFunctions';
// import axiosInstance from '../../../utils/axiosInstance';
// import {API_URL} from '@env';
// import WrapperContainer from '../../../components/WrapperContainer';
// export default function Payment() {
//   const {initPaymentSheet, presentPaymentSheet} = useStripe();
//   const [loading, setLoading] = useState(false);
//   const [amount, setAmount] = useState('');

//   const fetchPaymentSheetParams = async () => {
//     setLoading(true);
//     let payload = {
//       amount: amount,
//       description: 'Testing',
//     };
//     console.log('payload', payload);
//     try {
//       const res = await axiosInstance.post(
//         '/stripe/createPaymentIntent',
//         payload,
//       );

//       if (res && res.data) {
//         let resp = res.data.data;
//         console.log('resp', resp);
//         let paymentIntent = resp.paymentIntent.client_secret;
//         //   let ephemeralKey = resp.ephemeralKey.secret;
//         //   let customer = resp.customer.id;
//         return {
//           paymentIntent,
//           // ephemeralKey,
//           // customer,
//         };
//       } else {
//         throw new Error('No data received from server');
//       }
//     } catch (err) {
//       if (err && err.response && err.response.data) {
//         console.log('Error:', err.response.data);
//       } else {
//         console.log('Error:', err.message);
//       }
//       return null;
//     }
//   };

//   const initializePaymentSheet = async () => {
//     const {paymentIntent} = await fetchPaymentSheetParams();

//     const {error} = await initPaymentSheet({
//       merchantDisplayName: 'Sachida',
//       // customerId: customer,
//       paymentIntentClientSecret: paymentIntent,
//       // Set `allowsDelayedPaymentMethods` to true if your business can handle payment
//       //methods that complete payment after a delay, like SEPA Debit and Sofort.
//       // allowsDelayedPaymentMethods: true,
//       // defaultBillingDetails: {
//       //   name: 'Jane Doe',
//       // },
//     });

//     if (!error) {
//       setLoading(true);
//       openPaymentSheet();
//     } else {
//       console.log('ERROR', error);
//     }
//   };

//   const openPaymentSheet = async () => {
//     const {error} = await presentPaymentSheet();
//     setLoading(false);
//     if (error) {
//       Alert.alert(`Error code: ${error.code}`, error.message);
//     } else {
//       Alert.alert('Success', 'Your order is confirmed!');
//     }
//   };

//   // useEffect(() => {
//   //   initializePaymentSheet();
//   // }, []);

//   return (
//     <View
//       style={{
//         flex: 1,
//         // alignItems: 'center',
//         justifyContent: 'center',
//         // backgroundColor: 'black',
//       }}>
//       <TextInput
//         onChangeText={v => setAmount(v)}
//         style={{borderWidth: 1, borderColor: 'black', color: colors.blackColor}}
//       />
//       {loading ? (
//         <ActivityIndicator />
//       ) : (
//         <Button
//           title="Checkout"
//           // disabled={!loading}

//           onPress={initializePaymentSheet}
//         />
//       )}
//     </View>
//   );
// }
import {StyleSheet, Text, View} from 'react-native';
import React from 'react';

const Payment = () => {
  return (
    <View>
      <Text>Payment</Text>
    </View>
  );
};

export default Payment;

const styles = StyleSheet.create({});
