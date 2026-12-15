import {posts} from '../library'
import {Shell,Heading} from '../ui'
import Index from './search'
export const metadata = {title:'博文'}
export default function Archives(){
  return <Shell><Heading/><Index posts={posts}/></Shell>
}
