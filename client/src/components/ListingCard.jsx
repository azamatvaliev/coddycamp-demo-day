import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Box, CircleDollarSign, Lock, MessageSquareText, Pencil, Phone, Power, Trash2, Truck, Weight } from 'lucide-react';
import { useT } from '../i18n/LangContext';
import { cityCountry, cityName, fmtMoney } from '../utils/geo';
import { fmtShort } from '../utils/date';
import { roleLabel } from '../utils/constants';

// Della uslubidagi e'lon qatori: sana | marshrut | parametrlar | narx | aloqa
export default function ListingCard({ item, onEdit, onDelete, onToggle }) {
  const { t } = useT();
  const [showPhone, setShowPhone] = useState(false);
  const isCargo = item.type === 'cargo';
  const price = fmtMoney(item.price, item.currency);

  return (
    <li className={`lst ${item.status === 'closed' ? 'is-closed' : ''} ${item.isMine ? 'is-mine' : ''}`}>
      <div className="lst-date">
        <b>{fmtShort(item.dateFrom)}</b>
        {item.dateTo && <><span>—</span><b>{fmtShort(item.dateTo)}</b></>}
        {item.isMine && <span className="lst-badge">{item.status === 'closed' ? t('lst.closed') : t('lst.mineBadge')}</span>}
      </div>

      <div className="lst-route">
        <div className="lst-cities">
          <span className="city"><b>{cityName(item.from.city)}</b><small>{cityCountry(item.from.city)}</small></span>
          <ArrowRight size={18} className="lst-arrow" />
          <span className="city"><b>{cityName(item.to.city)}</b><small>{cityCountry(item.to.city)}</small></span>
        </div>
        {isCargo && item.cargoName && <div className="lst-cargo"><Box size={14} /> {item.cargoName}</div>}
        {item.note && <p className="lst-note"><MessageSquareText size={13} /> {item.note}</p>}
      </div>

      <div className="lst-params">
        <span><Truck size={14} /> {t(`bodyT.${item.bodyType}`)}</span>
        <span><Weight size={14} /> {item.weight} {t('lst.t')}{item.volume ? ` · ${item.volume} ${t('lst.m3')}` : ''}</span>
      </div>

      <div className="lst-price">
        <b>{price || t('lst.priceNeg')}</b>
        <small><CircleDollarSign size={12} /> {t(`pay.${item.payment}`)}</small>
      </div>

      <div className="lst-contact">
        {item.isMine ? (
          <div className="lst-owner-actions">
            <button className="icon-btn" onClick={() => onToggle(item)} title={item.status === 'closed' ? t('lst.reopen') : t('lst.close')} aria-label={t('lst.close')}><Power size={16} /></button>
            <button className="icon-btn" onClick={() => onEdit(item)} title={t('common.edit')} aria-label={t('common.edit')}><Pencil size={16} /></button>
            <button className="icon-btn danger" onClick={() => onDelete(item)} title={t('common.delete')} aria-label={t('common.delete')}><Trash2 size={16} /></button>
          </div>
        ) : item.contactHidden ? (
          <Link to="/login" className="btn ghost sm"><Lock size={14} /> {t('lst.loginToSee')}</Link>
        ) : showPhone ? (
          <a href={`tel:${item.contactPhone.replace(/[^\d+]/g, '')}`} className="lst-phone">
            <Phone size={14} /> {item.contactPhone}
            {item.contactName && <small>{item.contactName}</small>}
          </a>
        ) : (
          <button className="btn primary sm" onClick={() => setShowPhone(true)}><Phone size={14} /> {t('lst.showPhone')}</button>
        )}
        {item.owner && !item.isMine && (
          <small className="lst-by">{item.owner.company || item.owner.name} · {roleLabel(item.owner.role)}</small>
        )}
      </div>
    </li>
  );
}
