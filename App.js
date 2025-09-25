import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Provider as PaperProvider } from "react-native-paper";

import Home from "./components/Home";
import Events from "./components/Events";
import AddEvents from "./components/AddEvent";
import EventDetails from "./components/EventDetails";

const Stack = createNativeStackNavigator();
import { initDB } from "./database";
import { useEffect } from "react";

export default function App() {
  useEffect(() => {
    initDB(); // <-- ensures tables exist
  }, []);
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen name="Events" component={Events} />
        <Stack.Screen name="EventDetails" component={EventDetails} />
        <Stack.Screen name="AddEvents" component={AddEvents} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
