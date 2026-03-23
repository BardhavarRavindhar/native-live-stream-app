import {
  Keyboard,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import WrapperContainer from '../../../components/WrapperContainer';
import {moderateScale, textScale} from '../../../styles/responsiveSize';
import HeaderComp from '../../../components/Header';
import colors from '../../../styles/colors';
import fontFamily from '../../../styles/fontFamily';
import DatePicker from 'react-native-modern-datepicker';
import {getFormatedDate} from 'react-native-modern-datepicker';
import CountryCodeDropdownPicker from 'react-native-dropdown-country-picker';
import axiosInstance from '../../../utils/axiosInstance';
import {showError, showSucess} from '../../../utils/helperFunctions';
import {useSelector} from 'react-redux';
import Loader from '../../../components/Loader';

const EditDetails = ({route}) => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const userData = useSelector(state => state.auth.userData);
  const {name, value} = route.params;
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [inputs, setInputs] = useState({
    name: '',
    username: '',
    email: '',
  });

  const [inputsAddr, setInputsAddr] = useState({
    address: '',
    name: '',
    city: '',
    zip: '',
  });
  console.log('inputsAddr', inputsAddr);
  useEffect(() => {
    setInputs({
      name: value?.name,
      username: value?.username,
      email: value?.email,
    });
    setSelectedStartDate(value?.dob);
  }, [value]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await axiosInstance.get(
          `/user/getAddress?userId=${userData.data._id}`,
        );
        if (res && res.data) {
          let addr = res.data.data;

          if (addr == null) {
            setAddress('');

            setInputsAddr(prevState => ({
              ...prevState,
              address: '',
              name: '',
              city: '',
              zip: '',
            }));

            setCountry({name: 'United States'});
            setSelected('+1');
            setPhone('');
            setLoading(false);
          } else {
            setAddress(addr);

            setInputsAddr(prevState => ({
              ...prevState,
              address: addr.address,
              name: addr.name,
              city: addr.city,
              zip: addr.zipCode,
            }));

            setCountry({name: addr.country});
            setSelected(`+${addr.countryCode}`);
            setPhone(addr.phoneNumber.toString());
            setLoading(false);
          }
        }
      } catch (error) {}
    })();
  }, [userData, isFocused]);

  console.log('inputs', inputs);
  const [selected, setSelected] = useState('+1');
  const [country, setCountry] = useState({name: 'United States'});
  const [phone, setPhone] = useState('');

  const handleOnchange = (text, input) => {
    setInputs(prevState => ({...prevState, [input]: text}));
  };

  const handleOnchangeAddr = (text, input) => {
    setInputsAddr(prevState => ({...prevState, [input]: text}));
  };

  const [openStartDatePicker, setOpenStartDatePicker] = useState(false);
  const today = new Date();
  const startDate = getFormatedDate(
    today.setDate(today.getDate() + 1),
    'YYYY/MM/DD',
  );
  const [selectedStartDate, setSelectedStartDate] = useState('');
  const [startedDate, setStartedDate] = useState(startDate);

  function handleChangeStartDate(propDate) {
    setStartedDate(propDate);
  }

  const handleOnPressStartDate = () => {
    setOpenStartDatePicker(!openStartDatePicker);
  };

  console.log('startedDate', selectedStartDate);

  const onPressSaveVal = () => {
    Keyboard.dismiss();
    if (name !== 'Address') {
      let payload = {
        name: inputs.name,
        username: inputs.username,
        dob: selectedStartDate,
      };

      let payload1 = {
        email: inputs.email,
      };

      axiosInstance
        .put(
          `user/updateUserById/${userData.data._id}`,
          name === 'email' ? payload1 : payload,
        )
        .then(res => {
          if (res && res.data) {
            console.log('res', res.data);
            showSucess(res.data.message);
            navigation.goBack();
          }
        })
        .catch(err => {
          if (err && err.response && err.response.data) {
            console.log('err', err.response.data);
            let errResp = err.response.data;
            showError(errResp.message);
          }
        });
    } else {
      onValidUpdate();
    }
  };

  const onValidUpdate = () => {
    Keyboard.dismiss();
    let isValid = true;

    if (!inputsAddr.name) {
      showError('Enter your Name', 'name');
      isValid = false;
      return;
    }

    if (!inputsAddr.address) {
      showError('Enter your Address', 'address');
      isValid = false;
      return;
    }
    if (!inputsAddr.city) {
      showError('Enter your City', 'city');
      isValid = false;
      return;
    }

    if (!inputsAddr.zip) {
      showError('Enter your ZipCode', 'zip');
      isValid = false;
      return;
    }

    if (!phone) {
      showError('Enter your Phone Number', 'phone');
      isValid = false;
      return;
    }

    if (isValid) {
      onUpdateAddress();
    }
  };

  const onUpdateAddress = () => {
    let payload = {
      userId: userData?.data?._id,
      address: inputsAddr.address,
      name: inputsAddr.name,
      countryCode: selected,
      phoneNumber: phone,
      country: country.name,
      city: inputsAddr.city,
      zipCode: inputsAddr.zip,
      // size: value,
    };

    axiosInstance
      .post('user/createAddress', payload)
      .then(res => {
        if (res && res.data) {
          showSucess(res.data.message);
          navigation.goBack();
        }
      })
      .catch(err => {
        if (err && err.response && err.response.data) {
          console.log('err', err.response.data);
          let errResp = err.response.data;
          showError(errResp.message);
        }
      });
    // .finally(() => {

    // });
  };

  return (
    <WrapperContainer style={{padding: moderateScale(12)}}>
      <HeaderComp
        title={`${name}`}
        back
        onPress={() => navigation.goBack()}
        save
        onPressSave={onPressSaveVal}
      />

      {name === 'name' ? (
        <View
          style={{
            marginTop: moderateScale(16),
            paddingHorizontal: moderateScale(10),
          }}>
          <Text style={styles.label}>Name</Text>

          <TextInput
            style={styles.input}
            value={inputs.name}
            onChangeText={text => handleOnchange(text, 'name')}
          />

          {/* <Text style={styles.label}>Last Name</Text>

          <TextInput
            style={styles.input}
            onChangeText={text => handleOnchange(text, 'lastname')}
          /> */}
        </View>
      ) : name === 'username' ? (
        <View
          style={{
            marginTop: moderateScale(16),
            paddingHorizontal: moderateScale(10),
          }}>
          <Text style={styles.label}>Username</Text>

          <TextInput
            style={styles.input}
            value={inputs.username}
            onChangeText={text => handleOnchange(text, 'username')}
          />
        </View>
      ) : name === 'email' ? (
        <View
          style={{
            marginTop: moderateScale(16),
            paddingHorizontal: moderateScale(10),
          }}>
          <Text style={styles.label}>Email</Text>

          <TextInput
            style={styles.input}
            value={inputs.email}
            onChangeText={text => handleOnchange(text, 'email')}
          />
        </View>
      ) : name === 'Birth Date' ? (
        <View
          style={{
            marginTop: moderateScale(16),
            paddingHorizontal: moderateScale(10),
          }}>
          <Text style={styles.label}>Birth Date ( YY/MM/DD )</Text>

          <TouchableOpacity
            style={styles.input}
            onPress={handleOnPressStartDate}>
            <Text style={styles.labeldob}>{selectedStartDate}</Text>
          </TouchableOpacity>
        </View>
      ) : name === 'Address' ? (
        <>
          {loading ? (
            <Loader />
          ) : (
            <View
              style={{
                marginTop: moderateScale(16),
                paddingHorizontal: moderateScale(10),
              }}>
              <View
                style={
                  {
                    // marginTop: moderateScale(12),
                    //  marginBottom: moderateScale(12),
                  }
                }>
                <View
                  style={[
                    styles.lineStyle,
                    {borderBottomColor: colors.whiteColor},
                  ]}
                />
                <View style={{marginBottom: moderateScale(12)}}>
                  <CountryCodeDropdownPicker
                    selected={selected}
                    setSelected={setSelected}
                    setCountryDetails={setCountry}
                    phone={phone}
                    setPhone={setPhone}
                    countryCodeTextStyles={{
                      fontSize: textScale(14),
                      color: colors.whiteColor,
                    }}
                    dropdownTextStyles={{color: colors.whiteColor}}
                    dropdownStyles={{backgroundColor: colors.blackColor}}
                    countryCodeContainerStyles={{
                      backgroundColor: colors.blackColor,
                    }}
                    phoneStyles={{
                      color: colors.whiteColor,
                    }}
                    searchTextStyles={{
                      color: colors.whiteColor,
                    }}
                  />
                </View>

                <TextInput
                  style={styles.input1}
                  placeholder="Country"
                  placeholderTextColor={colors.gray5}
                  value={country?.name}
                  // editable={false}
                  onChangeText={text => setCountry({name: text})}
                />

                <TextInput
                  style={styles.input1}
                  placeholder="Full Name"
                  placeholderTextColor={colors.gray5}
                  value={inputsAddr.name}
                  // editable={false}
                  onChangeText={text => handleOnchangeAddr(text, 'name')}
                />
                <TextInput
                  style={styles.input1}
                  placeholder="Address"
                  placeholderTextColor={colors.gray5}
                  value={inputsAddr.address}
                  // editable={false}
                  onChangeText={text => handleOnchangeAddr(text, 'address')}
                />
                <TextInput
                  style={styles.input1}
                  placeholder="City"
                  placeholderTextColor={colors.gray5}
                  value={inputsAddr.city}
                  // editable={false}
                  onChangeText={text => handleOnchangeAddr(text, 'city')}
                />
                <TextInput
                  style={styles.input1}
                  placeholder="Zip Code"
                  placeholderTextColor={colors.gray5}
                  value={inputsAddr.zip}
                  // editable={false}
                  onChangeText={text => handleOnchangeAddr(text, 'zip')}
                />
                {/* <TextInput
                      style={styles.input1}
                      placeholder="Phone"
                      placeholderTextColor={colors.gray5}
                      value={inputs.phone}
                      // editable={false}
                      onChangeText={text => handleOnchange(text, 'phone')}
                    /> */}
              </View>
            </View>
          )}
        </>
      ) : null}
      <Modal
        animationType="slide"
        transparent={true}
        visible={openStartDatePicker}>
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <DatePicker
              mode="calendar"
              // minimumDate={startDate}
              minimumDate="1990-01-01"
              maximumDate={selectedStartDate}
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
              <Text style={{color: 'white'}}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </WrapperContainer>
  );
};

export default EditDetails;

const styles = StyleSheet.create({
  label: {
    color: colors.whiteColorOpacity60,
    fontFamily: fontFamily.medium,
    fontSize: textScale(14),
    marginTop: moderateScale(12),
  },
  labeldob: {
    color: colors.whiteColor,
    fontFamily: fontFamily.medium,
    fontSize: moderateScale(14),
    marginTop: moderateScale(12),
  },
  input: {
    height: moderateScale(42),
    borderBottomWidth: 1,
    borderBottomColor: colors.whiteColor,
    fontSize: textScale(16),
    color: colors.whiteColor,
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
  input1: {
    height: moderateScale(44),
    borderRadius: moderateScale(12),
    color: colors.whiteColor,
    borderColor: colors.whiteColor,
    padding: moderateScale(12),
    fontFamily: fontFamily.medium,
    fontSize: textScale(16),
    borderWidth: 1,
    textTransform: 'capitalize',
    marginBottom: moderateScale(12),
  },
});
