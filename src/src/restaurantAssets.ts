const asset = (filename: string) => `./assets/restaurant/${filename}`;

export const RESTAURANT_ASSETS = {
  bg: {
    outdoorStreet: asset('bg-outdoor-street.png'),
  },
  furniture: {
    stove: asset('furniture-stove.png'),
    counter: asset('furniture-counter.png'),
    table: asset('furniture-table.png'),
    wc: asset('furniture-wc.png'),
    jukebox: asset('furniture-jukebox.png'),
    decor: asset('furniture-decor-plant.png'),
    cashRegister: asset('furniture-cash-register.png'),
    arcade: asset('furniture-arcade-game.png'),
    door: asset('restaurant-door.png'),
    mailboxTrash: asset('exterior-mailbox-trash.png'),
  } as Record<string, string>,
  staff: {
    chef: asset('staff-chef.png'),
    waiter: asset('staff-waiter.png'),
    cleaner: asset('staff-cleaner.png'),
  } as Record<string, string>,
  customers: [
    asset('customer-male-1.png'),
    asset('customer-female-1.png'),
  ],
  dishes: {
    carrotSoup: asset('dish-carrot-soup.png'),
    greenSalad: asset('dish-green-salad.png'),
    fruitIcedTea: asset('dish-fruit-iced-tea.png'),
  } as Record<string, string>,
  status: {
    dirtyDishes: asset('status-dirty-dishes.png'),
    sleepBubble: asset('bubble-zzz-sleep.png'),
  },
};
