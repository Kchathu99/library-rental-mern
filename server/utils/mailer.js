const nodemailer = require('nodemailer');

let transporter;
async function getTransporter() {
  if (transporter) return transporter;
  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  } else {
    // No SMTP configured: use a free Ethereal test inbox (preview link is logged)
    const acc = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email', port: 587,
      auth: { user: acc.user, pass: acc.pass },
    });
  }
  return transporter;
}

const fmt = (d) => new Date(d).toDateString();

async function sendRentalEmail(user, order) {
  const rows = order.items
    .map((i) => `<tr><td>${i.title}</td><td>${i.format}</td><td>${i.quantity}</td><td>$${i.fee.toFixed(2)}</td></tr>`)
    .join('');
  const html = `
    <h2>Rental Confirmation</h2>
    <p>Hi ${user.name}, your rental was successful.</p>
    <p><b>Order ID:</b> ${order._id}<br/>
       <b>Rental date:</b> ${fmt(order.orderDate)}<br/>
       <b>Due date:</b> ${fmt(order.dueDate)}</p>
    <table border="1" cellpadding="6" cellspacing="0">
      <tr><th>Title</th><th>Format</th><th>Qty</th><th>Fee</th></tr>${rows}
    </table>
    <p><b>Total fee: $${order.totalFee.toFixed(2)}</b></p>`;
  const text =
    `Order ${order._id}\nRental date: ${fmt(order.orderDate)}\nDue date: ${fmt(order.dueDate)}\n\n` +
    order.items.map((i) => `- ${i.title} (${i.format}) x${i.quantity} = $${i.fee.toFixed(2)}`).join('\n') +
    `\n\nTotal: $${order.totalFee.toFixed(2)}`;

  const t = await getTransporter();
  const info = await t.sendMail({
    from: process.env.MAIL_FROM || 'Library <no-reply@library.local>',
    to: user.email,
    subject: `Rental confirmation - Order ${order._id}`,
    text, html,
  });
  const preview = nodemailer.getTestMessageUrl(info);
  if (preview) console.log('Email preview URL:', preview);
  return info;
}
module.exports = { sendRentalEmail };
