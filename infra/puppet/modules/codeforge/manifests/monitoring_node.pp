# @summary Provisions CLIENT2 (Nagios4 Core + Plugins + Apache Web UI on Ubuntu 26.04)
class codeforge::monitoring_node {
  package { ['nagios4', 'nagios-plugins-contrib', 'nagios-nrpe-plugin', 'apache2', 'apache2-utils']:
    ensure => installed,
  }

  exec { 'enable-nagios-apache-mods':
    command => '/usr/sbin/a2enmod cgi rewrite auth_digest authz_groupfile',
    unless  => '/usr/sbin/apache2ctl -M 2>/dev/null | grep -q cgid_module',
    require => Package['apache2', 'nagios4'],
    notify  => Service['apache2'],
  }

  service { ['nagios4', 'apache2']:
    ensure  => running,
    enable  => true,
    require => [Package['nagios4', 'apache2'], Exec['enable-nagios-apache-mods']],
  }
}
