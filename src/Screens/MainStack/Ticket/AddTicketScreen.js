import {
  Keyboard,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  Modal,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import WrapperContainer from '../../../components/WrapperContainer';
import {useNavigation} from '@react-navigation/native';
import {moderateScale, textScale, width} from '../../../styles/responsiveSize';
import HeaderComp from '../../../components/Header';
import InputComp from '../../../components/InputComp';
import colors from '../../../styles/colors';
import DatePicker from 'react-native-modern-datepicker';
import {getFormatedDate} from 'react-native-modern-datepicker';
import fontFamily from '../../../styles/fontFamily';
import {ButtonComp} from '../../../components/ButtonComp';
import axiosInstance from '../../../utils/axiosInstance';
import {useSelector} from 'react-redux';
import {showError, showSucess} from '../../../utils/helperFunctions';
import moment from 'moment';
import {Dropdown, MultiSelect} from 'react-native-element-dropdown';

const AddTicketScreen = ({route}) => {
  const {val} = route.params;

  const navigation = useNavigation();
  const userData = useSelector(state => state.auth.userData);
  const [errors, setErrors] = useState({});
  const [isFocus, setIsFocus] = useState(false);
  const [value, setValue] = useState(val);
  const [inputs, setInputs] = useState({noTicket: '', limitPer: '1'});
  const [loading, setLoading] = useState(false);
  const [addnw, setAddNw] = useState(false);
  const [openStartDatePicker, setOpenStartDatePicker] = useState(false);
  const [selectedStartDate, setSelectedStartDate] = useState('');

  const today = new Date();
  const startDate = getFormatedDate(
    today.setDate(today.getDate()),
    'YYYY/MM/DD',
  );
  const [startedDate, setStartedDate] = useState(startDate);
  const handleOnPressStartDate = () => {
    setOpenStartDatePicker(!openStartDatePicker);
  };

  function handleChangeStartDate(propDate) {
    setStartedDate(propDate);
  }

  const handleOnchange = (text, input) => {
    setInputs(prevState => ({...prevState, [input]: text}));
  };

  const handleError = (error, input) => {
    setErrors(prevState => ({...prevState, [input]: error}));
  };

  const ticketType = [{name: 'Royal'}, {name: 'Vip'}, {name: 'Basic'}];
  const onValidate = () => {
    Keyboard.dismiss();
    let isValid = true;

    if (!inputs.noTicket) {
      handleError('Enter No. Of Tickets', 'noTicket');
      isValid = false;
      return;
    } else if (inputs.noTicket === '0') {
      handleError('Enter valid No. Of Tickets', 'noTicket');
      isValid = false;
      return;
    }

    if (!inputs.limitPer) {
      handleError('Enter Ticket Limit Per user', 'limitPer');
      isValid = false;
      return;
    } else if (inputs.limitPer > inputs.noTicket) {
      handleError(
        'Ticket Limit Per user Should not Be greater than No. Of Tickets',
        'limitPer',
      );
      isValid = false;
      return;
    } else if (inputs.limitPer === '0') {
      handleError('Enter valid Ticket Limit Per user', 'limitPer');
      isValid = false;
      return;
    }

    if (selectedStartDate === '') {
      showError('Enter Ticket Expiry Date');
      isValid = false;
      return;
    }

    if (isValid) {
      AddTicketApi();
    }
  };

  const AddTicketApi = useCallback(() => {
    setLoading(true);

    const formattedDate = moment(selectedStartDate, 'YYYY/MM/DD')
      .format('MM/DD/YYYY')
      .replace(/-/g, '/');

    const payload = {
      ticketType: value,
      ticketNo: inputs.noTicket,
      limitPerUser: inputs.limitPer,
      userId: userData?.data?._id,
      expiryDate: formattedDate,
    };

    console.log('payload', payload);

    axiosInstance
      .post('ticket/createTicketSharing', payload)
      .then(res => {
        if (res && res.data) {
          if (res.data.status) {
            console.log('res', res.data);

            setInputs(prevState => ({
              ...prevState,
              ['noTicket']: '',
              ['limitPer']: '',
            }));

            setSelectedStartDate('');
            navigation.goBack();
          }
        }
      })
      .catch(err => {
        if (err && err.response && err.response.data) {
          console.log('err', err.response.data);
          let errResp = err.response.data;
          showError(errResp.message);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, [
    selectedStartDate,
    value,
    inputs.noTicket,
    inputs.limitPer,
    userData?.data?._id,
    navigation,
  ]);

  return (
    <WrapperContainer style={{padding: moderateScale(12)}}>
      <HeaderComp
        title={'Share Ticket'}
        back
        onPress={() => navigation.goBack()}
      />
      {/* <View
        style={{
          flexDirection: 'row',
          justifyContent: 'flex-end',
          marginTop: moderateScale(12),
        }}>
        <TouchableOpacity
          style={styles.buttonContainer}
          onPress={() => navigation.navigate('purticket')}
          activeOpacity={0.7}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Text style={[styles.textStyless, {marginRight: moderateScale(4)}]}>
              Show Tickets
            </Text>
          </View>
        </TouchableOpacity>
      </View> */}
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View
          style={{
            flex: 1,
            backgroundColor: colors.blackColor,
            marginTop: moderateScale(14),
          }}>
          {/* <View
            style={{
              paddingHorizontal: moderateScale(10),
              marginTop: moderateScale(8),
            }}>
            <Text style={styles.label}>Select Your Ticket</Text>
          </View> */}
          <Dropdown
            style={[
              styles.dropdown,
              // isFocus && {
              //   borderColor: colors.themeColor,
              //   borderWidth: 1.5,
              // },
            ]}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
            inputSearchStyle={styles.inputSearchStyle}
            itemTextStyle={styles.itemTextStyle}
            containerStyle={styles.containerStyle}
            activeColor={styles.activeColor}
            iconStyle={styles.iconStyle}
            iconColor={colors.blackColor}
            data={ticketType}
            disable={true}
            maxHeight={200}
            labelField="name"
            valueField="name"
            // search
            // searchPlaceholder="Search..."
            placeholder={!isFocus ? 'Select Your Ticket' : '...'}
            value={value}
            onFocus={() => setIsFocus(true)}
            onBlur={() => setIsFocus(false)}
            onChange={item => {
              setValue(item.name);
              setIsFocus(false);
            }}
          />
          <View
            style={{
              paddingHorizontal: moderateScale(10),
              marginTop: moderateScale(8),
            }}>
            <Text style={styles.label}>No. Of Ticket</Text>
          </View>
          <InputComp
            placeholder={'Enter No. Of Tickets'}
            keyboardType="numeric"
            onChangeText={text => handleOnchange(text, 'noTicket')}
            onFocus={() => handleError(null, 'noTicket')}
            error={errors.noTicket}
            value={inputs.noTicket}
            maxLength={10}
          />

          <View
            style={{
              paddingHorizontal: moderateScale(10),
              marginTop: moderateScale(8),
            }}>
            <Text style={styles.label}>Ticket Limit Per User</Text>
          </View>
          <InputComp
            placeholder={'Enter Ticket Limit Per User'}
            keyboardType="numeric"
            editable={false}
            onChangeText={text => handleOnchange(text, 'limitPer')}
            onFocus={() => handleError(null, 'limitPer')}
            error={errors.limitPer}
            value={inputs.limitPer}
            maxLength={10}
          />
          <View
            style={{
              paddingHorizontal: moderateScale(10),
              marginTop: moderateScale(8),
            }}>
            <Text style={styles.label}>Ticket Expiry</Text>
          </View>

          <TouchableOpacity onPress={handleOnPressStartDate}>
            <View
              style={{
                height: moderateScale(52),
                borderColor: colors.gray1,
                borderRadius: moderateScale(10),
                borderWidth: 1.5,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              <Text style={styles.textStyle}>
                {selectedStartDate === ''
                  ? 'Enter Expiry Date'
                  : selectedStartDate}
              </Text>
            </View>
          </TouchableOpacity>
          <View
            style={{
              marginTop: moderateScale(14),
            }}>
            <ButtonComp
              title="Share Ticket"
              isLoading={loading}
              onPress={onValidate}
            />
          </View>
        </View>
      </TouchableWithoutFeedback>
      <Modal
        animationType="slide"
        transparent={true}
        visible={openStartDatePicker}>
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <DatePicker
              mode="calendar"
              // minimumDate={startDate}
              minimumDate={startDate}
              // maximumDate="2020-07-25"
              selected={startedDate}
              onDateChanged={handleChangeStartDate}
              onSelectedChange={date => setSelectedStartDate(date)}
              options={{
                backgroundColor: '#1C1C1E',
                textHeaderColor: '#FF453A',
                textDefaultColor: '#FFFFFF',
                selectedTextColor: '#FFF',
                mainColor: '#FF453A',
                textSecondaryColor: '#FFFFFF',
                borderColor: 'rgba(122, 146, 165, 0.1)',
              }}
            />

            <TouchableOpacity onPress={handleOnPressStartDate}>
              <Text style={{color: 'white'}}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </WrapperContainer>
  );
};

export default AddTicketScreen;

const styles = StyleSheet.create({
  textStyle: {
    fontSize: textScale(14),
    color: colors.whiteColor,
    textTransform: 'capitalize',
    alignSelf: 'flex-start',
    paddingHorizontal: 15,
  },
  centeredView: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalView: {
    margin: 20,
    backgroundColor: '#1C1C1E',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    padding: 35,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  label: {
    fontFamily: fontFamily.semiBold,
    fontSize: textScale(14),
    color: colors.whiteColor,
    marginBottom: moderateScale(8),
    // marginTop: moderateScale(12),
  },
  buttonContainer: {
    borderRadius: moderateScale(24),
    backgroundColor: colors.gray2,
    height: moderateScale(40),
    width: width / 2.4,
    justifyContent: 'center',
  },

  dropdown: {
    height: moderateScale(52),
    borderColor: colors.whiteColorOpacity20,
    borderWidth: 1.5,
    borderRadius: moderateScale(8),
    paddingHorizontal: moderateScale(14),
    marginBottom: moderateScale(8),
  },
  placeholderStyle: {
    fontSize: 16,
    color: colors.whiteColor,
  },
  selectedTextStyle: {
    fontSize: 16,
    color: colors.whiteColor,
  },
  itemTextStyle: {
    fontSize: 16,
    color: colors.whiteColor,
  },
  inputSearchStyle: {
    fontSize: 16,
    color: colors.whiteColor,
  },
  containerStyle: {
    backgroundColor: colors.blackColor,
  },
  iconStyle: {
    width: moderateScale(30),
    height: moderateScale(30),
  },

  activeColor: {
    backgroundColor: colors.blackColor,
  },
  textStyless: {
    fontFamily: fontFamily.bold,
    color: colors.whiteColor,
    fontSize: textScale(18),
    textAlign: 'center',
  },
  priceStyle: {
    fontSize: textScale(14),
    fontFamily: fontFamily.medium,
    color: colors.themeColor,
    textTransform: 'capitalize',
  },

  dateStyle: {
    fontSize: textScale(12),
    fontFamily: fontFamily.bold,
    color: colors.gray5,
  },
  lineStyle: {
    borderBottomWidth: 0.7,
    borderBottomColor: colors.whiteColor,
    marginTop: moderateScale(10),
    marginBottom: moderateScale(10),
  },
});
