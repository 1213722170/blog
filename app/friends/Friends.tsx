import {Shell, Heading} from '../ui'
import {asset} from '../model'
import styles from './friends.module.css'

const friends = [
  {
    name: 'zestfulyk',
    avatar: 'b_900bb864c57dde3936210cb63206c166.jpg',
    link: 'https://zestfulyk.github.io/ZestfulYK-blog/',
    description: '前端大手子',
  },
  {
    name: '猫猫大人是也',
    avatar: '50056E6D432E05D30206F4AFCCF4DEA1.jpg',
    link: 'https://www.yuanshen.com/#/',
    description: '原神实在是太好玩了',
  },
  {
    name: '岛越月望',
    avatar: 'hero-full-960-7436f6fcebde.jpg',
    link: 'https://daoyezongzi.org/',
    description: '完美的文艺青年',
  },
]

export default function Friends({night=false}:{night?:boolean}) {
  return <Shell night={night} friends>
    <Heading night={night} friends/>
    <p className="motto">这里是我的好朋友们的站点，欢迎访问！</p>
    <ul className={night ? styles.vinyl : styles.directory}>
      {friends.map((friend,i)=><li key={friend.link}>
        <a href={friend.link} target="_blank" rel="noopener noreferrer">
          <span className={styles.number} aria-hidden="true">{night?'✦　':''}{String(i+1).padStart(2,'0')}</span>
          <span className={styles.portrait}>
            <img src={asset('/avatars/'+friend.avatar)} alt=""/>
          </span>
          <span>
            <strong>{friend.name}</strong>
            <small>{friend.description}</small>
          </span>
          <span className={styles.arrow} aria-hidden="true">↗</span>
        </a>
      </li>)}
    </ul>
  </Shell>
}
