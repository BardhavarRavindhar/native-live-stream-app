// import { createContext, useContext, useMemo } from "react"
// import { io } from "socket.io-client";

// const SocketContext = createContext(null);

// export const useSocket = () => {
//     const socket = useContext(SocketContext);
//     return socket;
// }


// export const SocketProvider = props => {
//     // this ip address change according to your device using emulator use emulator ip address 
//     const socket = useMemo(() => io.connect('http://192.168.185.181:3000'), []);

//     return (
//         <SocketContext.Provider value={socket}>
//             {props.children}
//         </SocketContext.Provider>
//     )
// }