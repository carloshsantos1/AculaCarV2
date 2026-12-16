import LocationSearch from "./LocationSearch";
import type { GoogleInputProps } from "../types/types";

// Campo de busca de destino da Home. Mantém o nome e as props do componente original,
// mas a busca usa o autocomplete do Geoapify (a mesma chave do mapa).
const GoogleTextInput = ({
  icon,
  initialLocation,
  selectedAddress,
  placeholder,
  containerStyle,
  resultsStyle,
  handlePress,
  onClear,
}: GoogleInputProps) => (
  <LocationSearch
    icon={icon}
    initialValue={initialLocation}
    selectedAddress={selectedAddress}
    placeholder={placeholder ?? "Para onde você vai?"}
    containerStyle={containerStyle}
    resultsStyle={resultsStyle}
    onSelect={handlePress}
    onClear={onClear}
  />
);

export default GoogleTextInput;
