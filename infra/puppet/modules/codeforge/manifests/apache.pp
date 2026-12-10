# @summary Configures Apache2 reverse proxy in front of Next.js (3000) and FastAPI (8000)
class codeforge::apache (
  String $server_name = 'codeforge.internal',
) {
  package { 'apache2':
    ensure => installed,
  }

  exec { 'enable-apache-proxy-modules':
    command => '/usr/sbin/a2enmod proxy proxy_http headers rewrite',
    unless  => '/usr/sbin/apache2ctl -M 2>/dev/null | grep -q proxy_http_module',
    require => Package['apache2'],
    notify  => Service['apache2'],
  }

  file { '/etc/apache2/sites-available/codeforge.conf':
    ensure  => file,
    owner   => 'root',
    group   => 'root',
    mode    => '0644',
    content => epp('codeforge/codeforge.vhost.conf.epp', {
      'server_name' => $server_name,
    }),
    require => Package['apache2'],
    notify  => Service['apache2'],
  }

  exec { 'enable-codeforge-vhost':
    command => '/usr/sbin/a2ensite codeforge.conf && /usr/sbin/a2dissite 000-default.conf',
    creates => '/etc/apache2/sites-enabled/codeforge.conf',
    require => File['/etc/apache2/sites-available/codeforge.conf'],
    notify  => Service['apache2'],
  }

  service { 'apache2':
    ensure  => running,
    enable  => true,
    require => Exec['enable-apache-proxy-modules'],
  }
}
