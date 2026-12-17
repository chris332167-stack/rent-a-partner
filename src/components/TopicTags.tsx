import { Link } from 'react-router-dom';
import { activities } from '../activities';
import { cities } from '../content';

export function TopicTags({cityId,activityId}:{cityId?:string;activityId?:string}) {
  const city=cities.find(item=>item.id===cityId);
  const activity=activities.find(item=>item.id===activityId);
  const tags=['#WeekendBuddyPK','#SocialCompanionship','#FriendsInPakistan','#WeekendOutings',...(activity?[`#${activity.id.replace(/-([a-z])/g,(_,letter:string)=>letter.toUpperCase())}`]:[]),...(city?[`#${city.id}`]:[])];
  return <nav className="topic-tags" aria-label="Related topics">{tags.map((tag,index)=><Link key={tag} to={index===tags.length-1&&city?`/cities/${city.id}`:activity?`/activities/${activity.id}`:'/activities'}>{tag}</Link>)}</nav>;
}
