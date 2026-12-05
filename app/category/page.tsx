import { RestaurantScreen } from "../features/restaurant/components/restaurant-screen";
import { getScreenMarkup } from "../features/restaurant/server/screen-markup";

export default async function CategoryPage() {
  const markup = await getScreenMarkup("noodle_category_list_open");
  return <RestaurantScreen markup={markup} showOrderDock />;
}
