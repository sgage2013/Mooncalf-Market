import { csrfFetch } from "./csrf";
import { IItem } from "./types/item";
import { ICategory } from "./types/category";
import { IActionCreator } from "./types/redux";
import { IHomeState } from "./types/home";

const GET_HOME_DATA = "items/getHomeData";

export const getHomeData = (data: {
  highestRated: IItem[];
  newArrivals: IItem[];
  categories: ICategory[];
}): any => ({
  type: GET_HOME_DATA,
  payload: data,
});

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const getHomeDataThunk = (): any => async (dispatch: any) => {
  const maxRetries = 5;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const res = await csrfFetch("/api/home");
      if (!res.ok) throw res;
      const data = await res.json();
      if (res.ok) {
        dispatch(
          getHomeData({
            highestRated: data.highestRated,
            newArrivals: data.newArrivals,
            categories: data.categories,
          }),
        );
      }
      return;
    } catch (e) {
      const status = e instanceof Response ? e.status : null;
      if (status !== null && status < 500) return;

      console.warn(
        `Home data failed (attempt ${attempt + 1}/${maxRetries + 1})`,
        status ?? e,
      );

      if (attempt === maxRetries) {
        return;
      }
      await wait(2000 * (attempt + 1));
    }
  }
};

const initialState: IHomeState = {
  highestRated: [],
  newArrivals: [],
  categories: [],
};

function homeReducer(state = initialState, action: IActionCreator) {
  switch (action.type) {
    case GET_HOME_DATA:
      return {
        ...state,
        highestRated: action.payload.highestRated,
        newArrivals: action.payload.newArrivals,
        categories: action.payload.categories,
      };
    default:
      return state;
  }
}

export default homeReducer;
