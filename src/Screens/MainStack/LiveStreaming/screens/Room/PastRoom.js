import {Alert, Text, View} from 'react-native';
import React, {useEffect, useCallback} from 'react';
import socketManager from '../../services/SocketManager';
import PastLiveStream from '../../Components/PasrLiveStream';
import PastSubRoomStream from '../../Components/PastSubRoomStream';
import {useStream} from '../../context/StreamContext';

const PastRoom = ({route}) => {
  const {data, tcType} = route.params;

  const {isPastCreator, setPastStream} = useStream();

  useEffect(() => {
    setPastStream(data);
  }, [data, setPastStream]);

  return (
    <View>
      <PastLiveStream videoURLS={data} isPastCreator={isPastCreator} />
      <PastSubRoomStream tcType={tcType} />
    </View>
  );
};

export default PastRoom;
