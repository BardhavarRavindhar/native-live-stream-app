// const TabArr = [
//   {
//     route: 'performance',
//     label: 'performance',
//     icon: 'musical-note',
//     component: PerformanceScreen,
//   },
//   {
//     route: 'ticket',
//     label: 'ticket',
//     icon: 'newspaper',
//     component: TicketScreen,
//   },
//   {
//     route: 'palace',
//     label: 'palace',
//     icon: 'person-outline',
//     component: PalaceScreen,
//   },
// ];

/* {TabArr.map((item, index) => {
        return (
          <Tab.Screen
            key={index}
            name={item.route}
            component={item.component}
            options={{
              tabBarShowLabel: false,
              tabBarButton: props => <TabButton {...props} item={item} />,
            }}
          />
        );
      })} */

import React, {useEffect, useRef} from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import colors from '../styles/colors';
import TicketScreen from '../Screens/MainStack/Ticket/TicketScreen';
import PalaceScreen from '../Screens/MainStack/Palace/PalaceScreen';
import Icons from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';
import {animate1, animate2, circle1, circle2} from '../styles/theme';
import {moderateScale, moderateScaleVertical} from '../styles/responsiveSize';
import Svg, {Path} from 'react-native-svg';
import Animated, {useAnimatedStyle, withTiming} from 'react-native-reanimated';
import {createStackNavigator} from '@react-navigation/stack';
import EditPalaceScreen from '../Screens/MainStack/Palace/EditPalaceScreen';
import EditDetails from '../Screens/MainStack/Palace/EditDetails';
import PalaceSettingsScreen from '../Screens/MainStack/Palace/PalaceSettingsScreen';
import UpcomingLiveScreen from '../Screens/MainStack/Palace/UpcomingLiveScreen';
import PerformanceScreen from '../Screens/MainStack/Performance/PerformanceScreen';
import SearchScreen from '../Screens/MainStack/Performance/SearchScreen';
import BoughtLiveScreen from '../Screens/MainStack/Performance/BoughtLiveScreen';
import UserDetailsScreen from '../Screens/MainStack/Performance/UserDetailsScreen';
import Payment from '../Screens/MainStack/Performance/Payment';
import AnalyticsScreen from '../Screens/MainStack/Analytics/AnalyticsScreen';
import LiveAnalyticScreen from '../Screens/MainStack/Analytics/LiveAnalyticScreen';
import TotalAnalyticScreen from '../Screens/MainStack/Analytics/TotalAnalyticScreen';
import WalletScreen from '../Screens/MainStack/Wallet/WalletScreen';
import WithdrawHistory from '../Screens/MainStack/Wallet/WithdrawHistory';
import {useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import EditCover from '../Screens/MainStack/Palace/EditCover';
import SupportScreen from '../Screens/MainStack/Palace/SupportScreen';
import AboutScreen from '../Screens/MainStack/Palace/AboutScreen';
import SupportHistory from '../Screens/MainStack/Palace/SupportHistory';
import NotifScreen from '../Screens/MainStack/Notification/NotifScreen';
import DeleteAccount from '../Screens/MainStack/Palace/DeleteAccount';
import AccountDetailsScreen from '../Screens/MainStack/Palace/AccountDetailsScreen';
import AddTicketScreen from '../Screens/MainStack/Ticket/AddTicketScreen';
import PurchasedTicket from '../Screens/MainStack/Ticket/PurchasedTicket';
const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

export const TabPalaceScreens = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: false,
      }}>
      <Stack.Screen name="palace" component={PalaceScreen} />
      <Stack.Screen name="editpalace" component={EditPalaceScreen} />
      <Stack.Screen name="cover" component={EditCover} />
      <Stack.Screen name="edit" component={EditDetails} />
      <Stack.Screen name="settings" component={PalaceSettingsScreen} />
      <Stack.Screen name="analytics" component={AnalyticsScreen} />
      <Stack.Screen name="liveanalytics" component={LiveAnalyticScreen} />
      <Stack.Screen name="totanalytic" component={TotalAnalyticScreen} />
      <Stack.Screen name="upcoming" component={UpcomingLiveScreen} />
      <Stack.Screen name="wallet" component={WalletScreen} />
      <Stack.Screen name="support" component={SupportScreen} />
      <Stack.Screen name="supporthistory" component={SupportHistory} />
      <Stack.Screen name="about" component={AboutScreen} />
      <Stack.Screen name="withdrawhistory" component={WithdrawHistory} />
      <Stack.Screen name="delete" component={DeleteAccount} />
      <Stack.Screen name="acdetails" component={AccountDetailsScreen} />
    </Stack.Navigator>
  );
};

export const TabPerformanceScreens = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: false,
      }}>
      <Stack.Screen name="performance" component={PerformanceScreen} />
      <Stack.Screen name="bought" component={BoughtLiveScreen} />
      <Stack.Screen name="searchUser" component={SearchScreen} />
      <Stack.Screen name="userdetails" component={UserDetailsScreen} />
      <Stack.Screen name="payment" component={Payment} />
      <Stack.Screen name="notif" component={NotifScreen} />
    </Stack.Navigator>
  );
};

export const TabTicketScreens = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: false,
      }}>
      <Stack.Screen name="ticket" component={TicketScreen} />
      <Stack.Screen name="addticket" component={AddTicketScreen} />
      <Stack.Screen name="purticket" component={PurchasedTicket} />
    </Stack.Navigator>
  );
};

const AnimatedSvg = Animated.createAnimatedComponent(Svg);
const TabButton = ({item, onPress, accessibilityState}) => {
  const userData = useSelector(state => state.auth.userData);
  const focused = accessibilityState.selected;
  const navigation = useNavigation();
  const viewRef = useRef(null);
  const circleRef = useRef(null);
  const textRef = useRef(null);

  const handlePress = () => {
    if (!userData && item.route === 'tabpalace') {
      navigation.navigate('loginfirst');
    } else {
      onPress();
    }
  };

  useEffect(() => {
    if (focused) {
      viewRef.current.animate(animate1);
      circleRef.current.animate(circle1);
      // textRef.current.transitionTo({ scale: 1 });
    } else {
      viewRef.current.animate(animate2);
      circleRef.current.animate(circle2);
      // textRef.current.transitionTo({ scale: 0 });
    }
  }, [focused]);

  const animatedStyles = useAnimatedStyle(() => {
    return {
      // translateX to the calculated offset with a smooth transition
      transform: [{translateX: withTiming(0, {duration: 500})}],
    };
  });

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={styles.container}
      activeOpacity={1}>
      <Animatable.View ref={viewRef} duration={500} style={styles.container}>
        <View
          style={[
            styles.btn,
            {
              borderColor: focused ? colors.blackColor : '#353535',
            },
          ]}>
          <AnimatedSvg
            width={120}
            height={50}
            viewBox="0 0 110 60"
            style={[
              styles.activeBackground,
              animatedStyles,
              {marginBottom: focused ? -moderateScale(12) : 0},
            ]}>
            <Path
              fill={focused ? colors.blackColor : '#353535'}
              d="M20 0H0c11.050 0 20 8.900 20 20v5c0 19.33 15.62 35 35 35s35-15.30 35-35v-5c0-11.020 8.954-20 20-20H20z"
            />
          </AnimatedSvg>
          <Animatable.View ref={circleRef} style={styles.circle} />
          <Icons
            name={item.icon}
            size={focused ? 28 : 24}
            color={focused ? colors.whiteColor : colors.themeColor}
            style={{marginTop: focused ? 0 : -moderateScale(24)}}
          />
        </View>
        <Text
          style={[
            styles.text,
            {marginTop: focused ? moderateScale(4) : -moderateScale(24)},
          ]}>
          {item.label}
        </Text>
      </Animatable.View>
    </TouchableOpacity>
  );
};

export default function TabRoutes() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          position: 'absolute',
          height: moderateScaleVertical(82),
          backgroundColor: '#353535',
          borderTopWidth: 10,
          borderTopColor: '#353535',
        },
      }}>
      <Tab.Screen
        name="tabperformance"
        component={TabPerformanceScreens}
        options={{
          tabBarShowLabel: false,
          tabBarButton: props => (
            <TabButton
              {...props}
              item={{
                route: 'performance',
                label: 'performance',
                icon: 'musical-note',
              }}
            />
          ),
        }}
      />

      <Tab.Screen
        name="tabticket"
        component={TabTicketScreens}
        options={{
          tabBarShowLabel: false,
          tabBarButton: props => (
            <TabButton
              {...props}
              item={{
                route: 'ticket',
                label: 'ticket',
                icon: 'newspaper',
              }}
            />
          ),
        }}
      />
      <Tab.Screen
        name="tabpalace"
        component={TabPalaceScreens}
        options={{
          tabBarShowLabel: false,
          tabBarButton: props => (
            <TabButton
              {...props}
              item={{
                route: 'tabpalace',
                label: 'palace',
                icon: 'person-outline',
              }}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  activeBackground: {
    position: 'absolute',
    bottom: 0,
  },
  btn: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderWidth: moderateScale(7),
    borderRadius: moderateScale(30),
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  circle: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.themeColor,
    borderRadius: moderateScale(60),
  },
  text: {
    fontSize: moderateScale(10),
    textAlign: 'center',
    color: colors.whiteColor,
    textTransform: 'capitalize',
  },
});
