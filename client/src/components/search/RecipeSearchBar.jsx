import { FiSearch } from "react-icons/fi";
export default function RecipeSearchBar({value,onChange}){return <label className="search-field advanced-search"><span className="sr-only">Search recipes</span><FiSearch aria-hidden="true"/><input type="search" value={value} onChange={e=>onChange(e.target.value)} placeholder="Search titles, ingredients, tags, cuisine…"/></label>}
