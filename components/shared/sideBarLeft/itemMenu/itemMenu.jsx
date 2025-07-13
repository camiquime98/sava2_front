import Link from 'next/link';
import styles from '../sideBarLeft.module.css';
import PropTypes from 'prop-types';

const ItemMenu = ({ href, icon: Icon, title }) => (
  <li className={styles.item}>
    <Link href={href} className={styles.link}>
      {Icon && <Icon className={styles.icon} />}
      <span>{title}</span>
    </Link>
  </li>
);

ItemMenu.propTypes = {
  href: PropTypes.string.isRequired,
  icon: PropTypes.elementType, 
  title: PropTypes.string.isRequired
};

export default ItemMenu